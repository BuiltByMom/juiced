import React, {useMemo, useState} from 'react';
import toast from 'react-hot-toast';
import {parseAbiItem} from 'viem';
import {erc20ABI, readContracts, useContractRead} from 'wagmi';
import useWallet from '@builtbymom/web3/contexts/useWallet';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {
	assert,
	cl,
	formatAmount,
	isEthAddress,
	isZeroAddress,
	MAX_UINT_256,
	toAddress,
	toBigInt,
	toNormalizedBN,
	truncateHex,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {defaultTxStatus, getClient} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {INCENTIVE_ABI} from '@utils/abi/incentiveMatcher.abi';
import {addIncentive, approveERC20} from '@utils/actions';
import {onInput, toSafeChainID} from '@utils/helpers';
import {POOLS_LIST} from '@utils/pools';
import {ImageWithFallback} from '@common/ImageWithFallback';
import {PoolsPopoverSelector} from '@common/SelectPopover.Pools';
import {TokenPopoverSelector} from '@common/SelectPopover.Tokens';

import type {FormEvent, ReactElement} from 'react';
import type {TAddress, TDict, TNormalizedBN} from '@builtbymom/web3/types';

type TPendingIncentives = {
	pool: TAddress;
	token: TAddress;
	amount: TNormalizedBN;
	symbol: string;
};
function PendingIncentives(): ReactElement {
	const {chainID} = useWeb3();
	const [startFrom, set_startFrom] = useState(19_278_231n);
	const [pendingIncentives, set_pendingIncentives] = useState<TPendingIncentives[]>([]);
	const [isFetchingHistory, set_isFetchingHistory] = useState(false);
	const {getToken} = useTokenList();

	/**************************************************************************
	 ** We first need to grab all the past incentives events from the contract.
	 ** This will allow us to know, for a given timeframe, which tokens were
	 ** incentived for which pool.
	 ** Once we have this, we can check if a pending incentive exists.
	 *************************************************************************/
	const filterIncentivizeEvents = useAsyncTrigger(async (): Promise<void> => {
		if (isFetchingHistory) {
			return;
		}
		set_isFetchingHistory(true);
		const publicClient = getClient(1);
		const rangeLimit = toBigInt(1_000_000);
		const deploymentBlockNumber = toBigInt(19_278_231);
		const currentBlockNumber = await publicClient.getBlockNumber();
		const incentives: TDict<TAddress[]> = {};
		const incentiveArr: string[] = [];
		let lastBlockChecked = startFrom;

		// Grab the events
		for (let i = deploymentBlockNumber; i < currentBlockNumber; i += rangeLimit) {
			const logs = await publicClient.getLogs({
				address: toAddress(process.env.INCENTIVE_CONTRACT),
				event: parseAbiItem('event NewIncentive(address indexed pool, address indexed reward, uint256 amount)'),
				fromBlock: i,
				toBlock: i + rangeLimit
			});
			for (const log of logs) {
				if (log.args.pool) {
					if (!incentives[log.args.pool]) {
						incentives[log.args.pool] = [];
					}
					if (log.args.reward && !isZeroAddress(log.args.reward)) {
						if (!incentives[log.args.pool].includes(log.args.reward)) {
							incentives[log.args.pool].push(log.args.reward);
							incentiveArr.push(`${log.args.pool}_${log.args.reward}`);
						}
					}
				}
				lastBlockChecked = log.blockNumber;
			}
		}

		//Grab the current status
		const data = await readContracts({
			contracts: [
				...incentiveArr
					.map(aggre => {
						const [pool, reward] = aggre.split('_');
						return {
							abi: INCENTIVE_ABI,
							chainId: chainID,
							functionName: 'incentives',
							address: toAddress(process.env.INCENTIVE_CONTRACT),
							args: [toAddress(pool), reward]
						};
					})
					.flat()
			]
		});

		//Built the incentive object
		const _pendingIncentives: TPendingIncentives[] = [];
		for (let index = 0; index < incentiveArr.length; index++) {
			const [pool, reward] = incentiveArr[index].split('_');
			if (data[index].status === 'success') {
				const amount = toBigInt((data[index].result as bigint) || 0n);
				if (amount > 0n) {
					const incentiveToken = getToken({address: toAddress(reward), chainID: 1});
					if (!incentiveToken) {
						//TODO: FETCH DATA ONCHAIN
						continue;
					}
					_pendingIncentives.push({
						pool: toAddress(pool),
						token: toAddress(reward),
						amount: toNormalizedBN(amount, incentiveToken?.decimals),
						symbol: incentiveToken.symbol
					});
				}
			}
		}

		set_pendingIncentives(_pendingIncentives);
		set_startFrom(lastBlockChecked);
		set_isFetchingHistory(false);
	}, [chainID, getToken, isFetchingHistory, startFrom]);

	const sortedIncentives = useMemo(() => {
		return pendingIncentives.sort((a, b) => {
			//Group them by a.pool
			if (a.pool < b.pool) {
				return -1;
			}
			if (a.pool > b.pool) {
				return 1;
			}
			//Then sort by the amount
			if (a.amount.raw < b.amount.raw) {
				return -1;
			}
			if (a.amount.raw > b.amount.raw) {
				return 1;
			}
			return 0;
		});
	}, [pendingIncentives]);

	return (
		<div className={'relative mx-auto w-full max-w-6xl rounded-lg border-4 border-neutral-900 bg-beige'}>
			<div className={'flex flex-col gap-4 px-4 py-6 md:p-10'}>
				<h2 className={'font-monument text-xl font-bold'}>{'Pending Incentives'}</h2>
				<p className={'text-sm'}>
					{'Here you can see the pending incentives that will be added to the pools on the next epoch.'}
				</p>
				<button
					id={'trigger-filterIncentivizeEvents'}
					onClick={filterIncentivizeEvents}
					className={'pointer-events-none hidden'}
				/>
				<div className={'mt-0 flex flex-col gap-4 md:mt-4'}>
					<div className={'flex flex-col gap-4 divide-y divide-neutral-900/20 md:gap-6 md:divide-none'}>
						{sortedIncentives.map((incentive, index) => {
							const currentPool = POOLS_LIST.find(
								pool => toAddress(pool.vaultAddress) === incentive.pool
							);
							return (
								<div
									key={index}
									className={'grid grid-cols-12 gap-0 pt-4 md:gap-4 md:pt-0'}>
									<div className={'col-span-12 hidden items-center gap-4 md:col-span-4 md:flex'}>
										<div className={'flex'}>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(
													1
												)}/${toAddress(currentPool?.collateralAddress)}/logo-128.png`}
												className={'size-8'}
											/>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(
													1
												)}/${toAddress(currentPool?.quoteAddress)}/logo-128.png`}
												className={'size-8 -ml-5'}
											/>
										</div>
										<div>
											<b>{currentPool?.poolName}</b>
											<p className={'-mt-1 text-sm text-neutral-700'}>
												{truncateHex(toAddress(currentPool?.poolAddress), 6)}
											</p>
										</div>
									</div>
									<div className={'col-span-12 hidden items-center gap-4 md:col-span-4 md:flex'}>
										<div className={'flex'}>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(1)}/${
													incentive.token
												}/logo-128.png`}
												className={'size-8'}
											/>
										</div>
										<div>
											<b>{incentive.symbol}</b>
											<p className={'-mt-1 text-sm text-neutral-700'}>
												{truncateHex(toAddress(incentive.token), 6)}
											</p>
										</div>
									</div>
									<div
										className={
											'col-span-12 flex items-center justify-start gap-2 md:col-span-4 md:hidden md:justify-end'
										}>
										<p className={'text-xs'}>{'Pool: '}</p>
										<b className={'text-right font-bold'}>{currentPool?.poolName}</b>
									</div>
									<div
										className={
											'col-span-12 flex items-center justify-start gap-2 md:col-span-4 md:justify-end md:gap-4'
										}>
										<p className={'block text-xs md:hidden'}>{'Amount: '}</p>
										<b className={'text-right font-bold'}>
											{`${formatAmount(incentive.amount.normalized, 6, 6)} ${incentive.symbol}`}
										</b>
									</div>
								</div>
							);
						})}
						<div
							className={`min-h-52 flex justify-center ${
								sortedIncentives.length >= 0 ? 'hidden' : isFetchingHistory ? '' : 'hidden'
							}`}>
							<div className={'flex flex-col items-center gap-2 pt-20 text-center'}>
								<p className={'w-2/3 text-sm text-neutral-700'}>
									{
										'We’ve dispatched someone into the incentives cave to fetch the pending incentives list for you anon. The journey is treacherous but he’ll be back soon, please be patient.'
									}
								</p>
								<IconSpinner />
							</div>
						</div>
						<div
							className={`min-h-52 flex justify-center ${
								sortedIncentives.length > 0 ? 'hidden' : isFetchingHistory ? 'hidden' : ''
							}`}>
							<div className={'flex flex-col items-center gap-2 pt-20 text-center'}>
								<p className={'w-2/3 text-sm text-neutral-700'}>
									{
										'Looks like there’s no incentives pending right now. Guess no one wants to throw money at you anon. Sad times.'
									}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default function Home(): ReactElement {
	const {balances, getBalance} = useWallet();
	const {address, provider, chainID} = useWeb3();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<TAddress | undefined>(undefined);
	const [selectedVaultAddress, set_selectedVaultAddress] = useState<TAddress | undefined>(undefined);
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [approveStatus, set_approveStatus] = useState(defaultTxStatus);
	const [addIncentiveStatus, set_addIncentiveStatus] = useState(defaultTxStatus);

	const tokensWithBalance = useMemo(
		() =>
			Object.values(balances[1] || [])
				.filter(({address}) => {
					return !isEthAddress(address);
				})
				.filter(({address, chainID}) => {
					return getBalance({address, chainID}).raw > 0n;
				})
				.concat(),
		[balances, getBalance]
	);

	const token = useMemo(
		() => selectedTokenAddress && tokensWithBalance?.find(token => token.address === selectedTokenAddress),
		[selectedTokenAddress, tokensWithBalance]
	);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
		e.preventDefault();
		const fromVault = selectedVaultAddress;
		const formToken = selectedTokenAddress;

		if (isZeroAddress(fromVault) || isZeroAddress(formToken)) {
			return;
		}

		const result = await addIncentive({
			connector: provider,
			// TODO: replace with token chain id
			chainID: chainID,
			amount: toBigInt(amount?.raw),
			pool: toAddress(fromVault),
			token: toAddress(formToken),
			contractAddress: toAddress(process.env.INCENTIVE_CONTRACT),
			shouldDisplaySuccessToast: false,
			statusHandler: set_addIncentiveStatus
		});
		if (result.isSuccessful) {
			onRefreshAllowance();
			set_amount(undefined);
			toast.success(
				`Congrats! You've added ${amount?.normalized} ${token?.symbol} to the pool rewards. Let's hope depositors are thirsty.`
			);
			document.getElementById('trigger-filterIncentivizeEvents')?.click();
		}
	};

	const {data: hasAllowance, refetch: onRefreshAllowance} = useContractRead({
		abi: erc20ABI,
		// TODO: switch to token chain id
		chainId: chainID,
		address: token?.address,
		functionName: 'allowance',
		args: [toAddress(address), toAddress(process.env.INCENTIVE_CONTRACT)],
		select(data) {
			if (isZeroAddress(address) || toBigInt(data) === 0n) {
				return false;
			}
			return toBigInt(data) >= toBigInt(amount?.raw);
		}
	});

	const onApprove = async (): Promise<void> => {
		if (approveStatus.pending || !token) {
			return;
		}
		assert(provider, 'provider');
		const result = await approveERC20({
			connector: provider,
			// TODO: switch to token chain id
			chainID: chainID,
			contractAddress: token.address,
			spenderAddress: toAddress(process.env.INCENTIVE_CONTRACT),
			amount: MAX_UINT_256,
			statusHandler: set_approveStatus,
			shouldDisplaySuccessToast: false
		});
		if (result.isSuccessful) {
			onRefreshAllowance();
			toast.success(
				`You've approved your ${token.symbol} to incentivize. Now just click submit and you're good to go.`
			);
		}
	};

	function renderApproveButton(): ReactElement {
		return (
			<button
				type={'button'}
				onClick={onApprove}
				disabled={
					hasIncentiveSet ||
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(token?.balance?.raw || 0n)
				}
				className={cl(
					'h-10 w-full md:w-28 min-w-28 rounded-lg border-2 text-base font-bold relative',
					'focus:ring-transparent focus:!border-neutral-600',
					'disabled:bg-neutral-300 bg-yellow',
					'border-neutral-600',
					'disabled:cursor-not-allowed',
					'disabled:text-neutral-400 text-neutral-900'
				)}>
				<div
					className={cl(
						'absolute inset-0 flex items-center justify-center transition-opacity',
						approveStatus.pending ? 'opacity-100' : 'opacity-0'
					)}>
					<IconSpinner className={'text-neutral-900'} />
				</div>
				<p className={approveStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Approve'}</p>
			</button>
		);
	}

	function renderIncentivizeButton(): ReactElement {
		return (
			<button
				type={'submit'}
				disabled={
					hasIncentiveSet ||
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(token?.balance?.raw || 0n)
				}
				className={cl(
					'h-10 w-full md:w-28 min-w-28 rounded-lg border-2 text-base font-bold relative',
					'focus:ring-transparent focus:!border-neutral-600',
					'disabled:bg-neutral-300 bg-blue hover:bg-blueHover transition-colors text-sm md:text-base',
					'border-neutral-600',
					'disabled:cursor-not-allowed',
					'disabled:text-neutral-400 text-neutral-900'
				)}>
				<div
					className={cl(
						'absolute inset-0 flex items-center justify-center transition-opacity',
						addIncentiveStatus.pending ? 'opacity-100' : 'opacity-0'
					)}>
					<IconSpinner className={'text-neutral-900'} />
				</div>
				<p className={addIncentiveStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Submit'}</p>
			</button>
		);
	}

	const {data: hasIncentiveSet} = useContractRead({
		abi: INCENTIVE_ABI,
		chainId: chainID,
		functionName: 'incentives',
		address: toAddress(process.env.INCENTIVE_CONTRACT),
		args: [toAddress(selectedVaultAddress), toAddress(selectedTokenAddress)],
		select(data) {
			return toBigInt(data) > 0n;
		}
	});

	return (
		<div className={'mb-10 flex flex-col gap-10'}>
			<div className={'mx-auto w-full max-w-6xl rounded-lg border-4 border-neutral-900 bg-beige'}>
				<div className={'flex flex-col gap-4 px-4 py-6 md:p-10'}>
					<h1 className={'font-monument text-xl'}>{'Incentivize'}</h1>
					<p className={'text-base md:text-lg md:leading-[32px]'}>
						{
							'Pick a pool, select your token, input the weekly amount and then kick back and relax, your pool is now juiced. Slurp!'
						}
					</p>
					<section>
						<form
							onSubmit={handleSubmit}
							id={'incentive-form'}
							className={'mt-4 flex flex-col gap-4'}>
							<div className={'flex flex-col gap-4 md:flex-row'}>
								<div className={'flex w-full flex-col gap-1'}>
									<label
										className={'text-sm font-bold md:text-base'}
										htmlFor={'pool'}>
										{'Select pool'}
									</label>
									<PoolsPopoverSelector
										onSelect={vaultAddress => set_selectedVaultAddress(vaultAddress)}
										options={POOLS_LIST}
									/>
								</div>
								<div className={'flex w-full flex-col gap-1'}>
									<label
										className={'text-sm font-bold md:text-base'}
										htmlFor={'token'}>
										{'Select token to incentivize'}
									</label>
									<TokenPopoverSelector
										onSelect={tokenAddress => set_selectedTokenAddress(tokenAddress)}
										options={tokensWithBalance}
									/>
								</div>
								<div className={'flex w-full flex-col gap-1'}>
									<label
										className={'text-sm font-bold md:text-base'}
										htmlFor={'amount'}>
										{'Amount'}
									</label>
									<div
										className={cl(
											'h-10 w-full overflow-x-scroll rounded-lg outline-none scrollbar-none',
											'border-2 border-neutral-900 bg-beige relative px-2',
											'flex flex-row justify-between items-center gap-4'
										)}>
										<input
											className={cl(
												'w-full h-full bg-transparent',
												'h-10 w-full overflow-x-scroll py-4 outline-none scrollbar-none'
											)}
											placeholder={'0.00'}
											type={'number'}
											min={0}
											autoComplete={'off'}
											value={amount === undefined ? '' : amount.normalized}
											onChange={e =>
												set_amount(onInput(e, token?.decimals || 18, token?.balance))
											}
										/>
										<button
											type={'button'}
											disabled={!token?.balance || token?.balance.raw === 0n}
											onClick={() => set_amount(token?.balance || zeroNormalizedBN)}
											className={'text-xs font-bold transition-opacity disabled:opacity-40'}>
											{'Max'}
										</button>
									</div>
									{token && (
										<button
											type={'button'}
											suppressHydrationWarning
											disabled={token.balance.raw === 0n}
											onClick={() => set_amount(token.balance || zeroNormalizedBN)}
											className={'mt-1 block pl-2 text-left text-xs text-neutral-900'}>
											{`${formatAmount(token.balance.normalized || 0, 4)} ${
												token.symbol
											} available`}
										</button>
									)}
								</div>
								<div className={'flex w-full flex-col gap-1 md:w-fit'}>
									<label className={'hidden font-bold md:block'}>&nbsp;</label>
									{hasAllowance ? renderIncentivizeButton() : renderApproveButton()}
								</div>
							</div>
							{hasIncentiveSet ? (
								<p className={'text-xs font-bold text-red'}>
									{
										'Oh no. This token has already been added as an incentive to this pool for this epoch. You can wait for next epoch or incentivize with another token.'
									}
								</p>
							) : (
								<p className={'text-xs font-bold'}>
									{'Add rewards to the epoch starting on Thursday 23rd. They will last for a week.'}
								</p>
							)}

							{/* {hasAllowance ? renderIncentivizeButton() : renderApproveButton()} */}
						</form>
					</section>
				</div>
			</div>
			<PendingIncentives />
		</div>
	);
}
