import {type ReactElement, useCallback, useState} from 'react';
import {toast} from 'react-hot-toast';
import {erc20Abi} from 'viem';
import {useReadContract} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {
	assert,
	assertAddress,
	cl,
	formatAmount,
	isZeroAddress,
	MAX_UINT_256,
	toAddress,
	toBigInt,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {defaultTxStatus} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {approveERC20, zapIn} from '@utils/actions';
import {onInput} from '@utils/helpers';

import type {TNormalizedBN} from '@builtbymom/web3/types';
import type {TPoolData, TPoolListItem} from '@utils/types';

export function DepositTab(props: {
	pool: TPoolListItem;
	poolData: TPoolData;
	onRefreshPoolData: VoidFunction;
}): ReactElement {
	const {address, provider} = useWeb3();
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [approveStatus, set_approveStatus] = useState(defaultTxStatus);
	const [depositStatus, set_depositStatus] = useState(defaultTxStatus);

	const {data: hasAllowance, refetch: onRefreshAllowance} = useReadContract({
		abi: erc20Abi,
		chainId: props.pool.chainID,
		address: props.pool.tokenAddress,
		functionName: 'allowance',
		args: [toAddress(address), toAddress(process.env.ZAP_ADDRESS)],
		query: {
			select(data) {
				if (isZeroAddress(address) || toBigInt(data) === 0n) {
					return false;
				}
				return toBigInt(data) >= toBigInt(amount?.raw);
			}
		}
	});

	const onApprove = useCallback(async () => {
		if (approveStatus.pending) {
			return;
		}
		assert(provider, 'provider');
		assertAddress(toAddress(process.env.ZAP_ADDRESS), 'ZAP_ADDRESS');
		assertAddress(props.pool.tokenAddress, 'props.pool.tokenAddress');

		const result = await approveERC20({
			connector: provider,
			chainID: props.pool.chainID,
			contractAddress: props.pool.tokenAddress,
			spenderAddress: toAddress(process.env.ZAP_ADDRESS),
			amount: MAX_UINT_256,
			statusHandler: set_approveStatus,
			shouldDisplaySuccessToast: false
		});
		if (result.isSuccessful) {
			onRefreshAllowance();
			props.onRefreshPoolData();
			toast.success(`Your ${props.pool.tokenSymbol} has been approved. Now it's time to deposit them.`);
		}
	}, [approveStatus.pending, provider, props, onRefreshAllowance]);

	const onDeposit = useCallback(async (): Promise<void> => {
		const result = await zapIn({
			connector: provider,
			chainID: props.pool.chainID,
			amount: toBigInt(amount?.raw),
			vaultAddress: props.pool.vaultAddress,
			contractAddress: toAddress(process.env.ZAP_ADDRESS),
			shouldDisplaySuccessToast: false,
			statusHandler: set_depositStatus
		});
		if (result.isSuccessful) {
			onRefreshAllowance();
			props.onRefreshPoolData();
			set_amount(undefined);
			toast.success(`You successfully deposited ${amount?.normalized} ${props.pool.tokenSymbol}.`);
		}
	}, [provider, props, amount?.raw, amount?.normalized, onRefreshAllowance]);

	function renderApproveButton(): ReactElement {
		return (
			<button
				onClick={onApprove}
				disabled={
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(props.poolData.tokenBalanceOf?.raw || 0n)
				}
				className={cl(
					'h-10 w-full md:w-28 md:min-w-28 rounded-lg border-2 border-neutral-900 text-center',
					'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
					'focus:ring-transparent focus:!border-neutral-900 relative',
					'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
				)}>
				<div
					className={cl(
						'absolute inset-0 flex items-center justify-center transition-opacity',
						approveStatus.pending ? 'opacity-100' : 'opacity-0'
					)}>
					<IconSpinner className={'text-neutral-0'} />
				</div>
				<p className={approveStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Approve'}</p>
			</button>
		);
	}

	function renderDepositButton(): ReactElement {
		return (
			<button
				onClick={onDeposit}
				disabled={
					!provider ||
					toBigInt(amount?.raw) === 0n ||
					toBigInt(amount?.raw) > toBigInt(props.poolData.tokenBalanceOf?.raw || 0n)
				}
				className={cl(
					'h-10 w-full md:w-28 md:min-w-28 rounded-lg border-2 border-neutral-900 text-center',
					'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
					'focus:ring-transparent focus:!border-neutral-900 relative',
					'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
				)}>
				<div
					className={cl(
						'absolute inset-0 flex items-center justify-center transition-opacity',
						depositStatus.pending ? 'opacity-100' : 'opacity-0'
					)}>
					<IconSpinner className={'text-neutral-0'} />
				</div>
				<p className={depositStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Deposit'}</p>
			</button>
		);
	}

	return (
		<div>
			<div className={'flex flex-col gap-2 md:flex-row'}>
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
						onChange={e => set_amount(onInput(e, props.pool.decimals, props.poolData?.tokenBalanceOf))}
					/>
					<button
						disabled={!props.poolData?.tokenBalanceOf || props.poolData?.tokenBalanceOf.raw === 0n}
						onClick={() => set_amount(props.poolData?.tokenBalanceOf || zeroNormalizedBN)}
						className={'text-xs font-bold'}>
						{'Max'}
					</button>
				</div>
				{hasAllowance ? renderDepositButton() : renderApproveButton()}
			</div>
			<button
				type={'button'}
				suppressHydrationWarning
				disabled={!props.poolData?.tokenBalanceOf || props.poolData?.tokenBalanceOf.raw === 0n}
				onClick={() => set_amount(props.poolData?.tokenBalanceOf || zeroNormalizedBN)}
				className={'mt-1 block pl-2 text-xs text-neutral-900'}>
				{`${formatAmount(props.poolData.tokenBalanceOf?.normalized || 0, 4)} ${
					props.pool.tokenSymbol
				} available to deposit`}
			</button>
		</div>
	);
}
