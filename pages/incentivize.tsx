import React, {useMemo, useState} from 'react';
import toast from 'react-hot-toast';
import {PendingIncentives} from 'components/PendingIncentives';
import {erc20Abi} from 'viem';
import {useReadContract} from 'wagmi';
import useWallet from '@builtbymom/web3/contexts/useWallet';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {
	assert,
	cl,
	formatAmount,
	isEthAddress,
	isZeroAddress,
	MAX_UINT_256,
	toAddress,
	toBigInt,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {defaultTxStatus} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {INCENTIVE_ABI} from '@utils/abi/incentiveMatcher.abi';
import {addIncentive, approveERC20} from '@utils/actions';
import {getNextThursday, onInput} from '@utils/helpers';
import {POOLS_LIST} from '@utils/pools';
import {PoolsPopoverSelector} from '@common/SelectPopover.Pools';
import {TokenPopoverSelector} from '@common/SelectPopover.Tokens';

import type {FormEvent, ReactElement} from 'react';
import type {TAddress, TNormalizedBN} from '@builtbymom/web3/types';

/* Array of addresses of tokens that won't work. For now USDT */
const NOT_WORKING_TOKENS = ['0xdac17f958d2ee523a2206206994597c13d831ec7'];

export default function Home(): ReactElement {
	const {balances, getBalance} = useWallet();
	const {address, provider} = useWeb3();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<TAddress | undefined>(undefined);
	const [selectedVaultAddress, set_selectedVaultAddress] = useState<TAddress | undefined>(undefined);
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [approveStatus, set_approveStatus] = useState(defaultTxStatus);
	const [addIncentiveStatus, set_addIncentiveStatus] = useState(defaultTxStatus);

	const tokensWithBalance = useMemo(
		() =>
			Object.values(balances[1] || [])
				.filter(({address}) => {
					return !isEthAddress(address) && !NOT_WORKING_TOKENS.includes(address.toLowerCase());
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

		if (isZeroAddress(fromVault) || isZeroAddress(formToken) || !token) {
			return;
		}

		const result = await addIncentive({
			connector: provider,
			chainID: token.chainID,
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

	const {data: hasAllowance, refetch: onRefreshAllowance} = useReadContract({
		abi: erc20Abi,
		chainId: token?.chainID,
		address: token?.address,
		functionName: 'allowance',
		args: [toAddress(address), toAddress(process.env.INCENTIVE_CONTRACT)],
		query: {
			select(data) {
				if (isZeroAddress(address) || toBigInt(data) === 0n) {
					return false;
				}
				return toBigInt(data) >= toBigInt(amount?.raw);
			}
		}
	});

	const onApprove = async (): Promise<void> => {
		if (approveStatus.pending || !token) {
			return;
		}
		assert(provider, 'provider');
		const result = await approveERC20({
			connector: provider,
			chainID: token?.chainID,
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
					!provider ||
					Boolean(hasIncentiveSet) ||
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
					!provider ||
					Boolean(hasIncentiveSet) ||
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

	const {data: hasIncentiveSet} = useReadContract({
		abi: INCENTIVE_ABI,
		chainId: token?.chainID,
		functionName: 'incentives',
		address: toAddress(process.env.INCENTIVE_CONTRACT),
		args: [toAddress(selectedVaultAddress), toAddress(selectedTokenAddress)],
		query: {
			select(data) {
				return toBigInt(data) > 0n;
			}
		}
	});

	return (
		<div className={'mx-auto mb-10 flex max-w-6xl flex-col gap-10'}>
			<div className={'mx-auto w-full rounded-lg border-4 border-neutral-900 bg-beige'}>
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
											step={token?.decimals ? `1e-${token.decimals}` : '1e-6'}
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
									{'Add rewards to the epoch starting on '}
									{getNextThursday()}
									{'. They will last for a week.'}
								</p>
							)}
						</form>
					</section>
				</div>
			</div>
			<PendingIncentives />
		</div>
	);
}
