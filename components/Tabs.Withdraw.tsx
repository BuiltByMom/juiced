import {type ReactElement, useCallback, useMemo, useState} from 'react';
import {toast} from 'react-hot-toast';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {cl, formatAmount, toBigInt, toNormalizedBN, zeroNormalizedBN} from '@builtbymom/web3/utils';
import {defaultTxStatus} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {unstakeSome} from '@utils/actions';
import {convertToYVToken, onInput} from '@utils/helpers';

import type {TNormalizedBN} from '@builtbymom/web3/types';
import type {TPoolData, TPoolListItem} from '@utils/types';

export function WithdrawTab(props: {
	pool: TPoolListItem;
	poolData: TPoolData;
	onRefreshPoolData: VoidFunction;
}): ReactElement {
	const {provider} = useWeb3();
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [isMax, set_isMax] = useState(false);
	const [withdrawStatus, set_withdrawStatus] = useState(defaultTxStatus);
	const actualBalanceInTokenForStaking = useMemo((): TNormalizedBN => {
		return toNormalizedBN(
			((props.poolData?.stakingBalanceOf?.raw || 0n) * (props.poolData?.vaultPPS.raw || 0n)) /
				toBigInt(10 ** props.pool.decimals),
			props.pool.decimals
		);
	}, [props.poolData?.stakingBalanceOf?.raw, props.poolData?.vaultPPS.raw, props.pool.decimals]);

	const onUnstake = useCallback(async (): Promise<void> => {
		let actualValue = convertToYVToken(
			amount?.raw || 0n,
			props.pool.decimals,
			toBigInt(props.poolData?.vaultPPS.raw)
		);
		if (isMax) {
			actualValue = props.poolData?.stakingBalanceOf || zeroNormalizedBN;
		}
		const result = await unstakeSome({
			connector: provider,
			chainID: props.pool.chainID,
			amount: toBigInt(actualValue?.raw),
			contractAddress: props.pool.stakingAddress,
			statusHandler: set_withdrawStatus
		});
		if (result.isSuccessful) {
			props.onRefreshPoolData();
			set_amount(undefined);
			toast.success('You successfully unstaked.');
		}
	}, [amount?.raw, isMax, provider, props]);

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
						onChange={e => {
							set_amount(onInput(e, props.pool.decimals, actualBalanceInTokenForStaking));
							set_isMax(false);
						}}
					/>
					<button
						type={'button'}
						disabled={!props.poolData?.stakingBalanceOf || props.poolData?.stakingBalanceOf.raw === 0n}
						onClick={() => {
							set_amount(actualBalanceInTokenForStaking || zeroNormalizedBN);
							set_isMax(true);
						}}
						className={'text-xs font-bold'}>
						{'Max'}
					</button>
				</div>
				<button
					onClick={onUnstake}
					disabled={
						!provider ||
						toBigInt(amount?.raw) === 0n ||
						toBigInt(amount?.raw) > toBigInt(actualBalanceInTokenForStaking?.raw || 0n)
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
							withdrawStatus.pending ? 'opacity-100' : 'opacity-0'
						)}>
						<IconSpinner className={'text-neutral-900'} />
					</div>
					<p className={withdrawStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Withdraw'}</p>
				</button>
			</div>
			<button
				suppressHydrationWarning
				disabled={!props.poolData?.stakingBalanceOf || props.poolData?.stakingBalanceOf.raw === 0n}
				onClick={() => {
					set_amount(actualBalanceInTokenForStaking || zeroNormalizedBN);
					set_isMax(true);
				}}
				className={'mt-1 block pl-2 text-xs text-neutral-900'}>
				{`${formatAmount(actualBalanceInTokenForStaking?.normalized || 0, 4)} ${
					props.pool.tokenSymbol
				} available to withdraw`}
			</button>
		</div>
	);
}
