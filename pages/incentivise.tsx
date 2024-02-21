import React, {useMemo, useState} from 'react';
import toast from 'react-hot-toast';
import {erc20ABI, useContractRead} from 'wagmi';
import useWallet from '@builtbymom/web3/contexts/useWallet';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {assert, cl, isZeroAddress, MAX_UINT_256, toAddress, toBigInt} from '@builtbymom/web3/utils';
import {defaultTxStatus} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {addIncentive, approveERC20} from '@utils/actions';
import {onInput} from '@utils/helpers';
import {POOLS_LIST} from '@utils/pools';

import type {FormEvent, ReactElement} from 'react';
import type {Address} from 'viem';
import type {TAddress, TNormalizedBN} from '@builtbymom/web3/types';

export default function Home(): ReactElement {
	const {balances, getBalance} = useWallet();
	const {address, provider, chainID} = useWeb3();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<Address | undefined>(undefined);
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [approveStatus, set_approveStatus] = useState(defaultTxStatus);
	const [addIncentiveStatus, set_addIncentiveStatus] = useState(defaultTxStatus);

	const tokensWithBalance = useMemo(
		() =>
			Object.values(balances[1] || [])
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
		const form = e.currentTarget as HTMLFormElement;
		const formData = new FormData(form);
		const formPool = formData.get('pool') as TAddress;
		const formToken = formData.get('token') as TAddress;

		if (!formPool || !formToken) {
			return;
		}

		const result = await addIncentive({
			connector: provider,
			// TODO: replace with token chain id
			chainID: chainID,
			amount: toBigInt(amount?.raw),
			pool: formPool,
			token: formToken,
			contractAddress: toAddress(process.env.INCENTIVE_CONTRACT),
			statusHandler: set_addIncentiveStatus
		});
		if (result.isSuccessful) {
			onRefreshAllowance();
			set_amount(undefined);
			toast.success(
				`Congrats! You've added ${amount?.normalized} ${token?.symbol} to the pool rewards. Let's hope depositors are thirsty.`
			);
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
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(token?.balance?.raw || 0n)
				}
				className={cl(
					'h-10 w-28 min-w-28 rounded-lg border-2 text-base font-bold relative',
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
				onClick={() => {}}
				disabled={
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(token?.balance?.raw || 0n)
				}
				className={cl(
					'h-10 w-28 min-w-28 rounded-lg border-2 text-base font-bold relative',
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

	return (
		<div className={'mx-auto w-full max-w-6xl rounded-lg border-4 border-neutral-900 bg-beige'}>
			<div className={'flex flex-col gap-4 p-10'}>
				<h1 className={'font-monument text-xl'}>{'Incentives'}</h1>
				<p className={'text-lg'}>
					{
						'Pick a pool, select your token, input the weekly amount and then kick back and relax, your pool is now juiced. Slurp!'
					}
				</p>
				<section>
					<form
						onSubmit={handleSubmit}
						id={'incentive-form'}
						className={'flex flex-col gap-4'}>
						<div className={'grid grid-cols-1 gap-4 lg:grid-cols-3'}>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'pool'}>
									{'Select pool'}
								</label>
								<select
									name={'pool'}
									className={
										'h-10 rounded-lg border-r-8 border-transparent bg-beige p-2 outline outline-neutral-700 focus:outline'
									}>
									{POOLS_LIST.map(pool => (
										<option
											key={pool.name}
											value={pool.vaultAddress}>
											{pool.name}
										</option>
									))}
								</select>
							</div>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'token'}>
									{'Select token to incentivize'}
								</label>
								<select
									name={'token'}
									onChange={e => set_selectedTokenAddress(e.target.value as Address)}
									className={
										'h-10 rounded-lg border-r-8 border-transparent bg-beige p-2 outline outline-neutral-700 focus:outline'
									}
									defaultValue={tokensWithBalance?.[0]?.address}>
									{/* TODO: remove it */}
									{tokensWithBalance?.length === 0 && (
										<option
											value={''}
											disabled
											selected>
											{'No tokens in your wallet'}
										</option>
									)}
									{tokensWithBalance?.map(token => (
										<option
											key={token.address}
											value={token.address}>
											{token.symbol}
										</option>
									))}
								</select>
							</div>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'amount'}>
									{'Amount'}
								</label>
								<input
									id={'amount'}
									name={'amount'}
									className={
										'font-number h-10 w-full overflow-x-scroll rounded-lg bg-beige p-2 font-bold outline outline-neutral-700 scrollbar-none focus:outline'
									}
									placeholder={'0.00'}
									type={'number'}
									min={0}
									autoComplete={'off'}
									value={amount === undefined ? '' : amount.normalized}
									onChange={e => {
										set_amount(onInput(e, token?.decimals || 18, token?.balance));
									}}
								/>
							</div>
						</div>
						<p className={'text-xs font-bold'}>
							{'Add rewards to the epoch starting on Thursday 23rd. They will last for a week.'}
						</p>
						{hasAllowance ? renderIncentivizeButton() : renderApproveButton()}
					</form>
				</section>
			</div>
		</div>
	);
}
