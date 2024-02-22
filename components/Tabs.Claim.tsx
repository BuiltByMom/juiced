import {type ReactElement, useCallback, useState} from 'react';
import {toast} from 'react-hot-toast';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {cl, formatAmount, toAddress, toBigInt} from '@builtbymom/web3/utils';
import {defaultTxStatus} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {claimRewards, zapOut} from '@utils/actions';
import {Counter} from '@common/Counter';

import type {TPoolData, TPoolListItem, TRewardData} from '@utils/types';

export function ClaimTab(props: {
	pool: TPoolListItem;
	poolData: TPoolData;
	rewardsData: TRewardData[];
	onRefreshPoolData: VoidFunction;
	onRefreshRewardsData: VoidFunction;
}): ReactElement {
	const {provider} = useWeb3();
	const [claimStatus, set_claimStatus] = useState(defaultTxStatus);
	const [exitStatus, set_exitStatus] = useState(defaultTxStatus);

	const onClaim = useCallback(async (): Promise<void> => {
		const result = await claimRewards({
			connector: provider,
			chainID: props.pool.chainID,
			contractAddress: props.pool.stakingAddress,
			shouldDisplaySuccessToast: false,
			statusHandler: set_claimStatus
		});
		if (result.isSuccessful) {
			props.onRefreshPoolData();
			props.onRefreshRewardsData();
			toast.success('You successfully claimed your rewards!');
		}
	}, [provider, props]);

	const onClaimAndExit = useCallback(async (): Promise<void> => {
		const result = await zapOut({
			connector: provider,
			chainID: props.pool.chainID,
			vaultAddress: props.pool.vaultAddress,
			contractAddress: toAddress(process.env.ZAP_IN_ADDRESS),
			amount: toBigInt(props.poolData.stakingBalanceOf.raw),
			shouldDisplaySuccessToast: false,
			exit: true,
			statusHandler: set_exitStatus
		});
		if (result.isSuccessful) {
			props.onRefreshPoolData();
			props.onRefreshRewardsData();
			toast.success('You successfully exited the vault and claimed your rewards!');
		}
	}, [provider, props]);

	if (props.rewardsData.length === 0) {
		return (
			<div className={'grid w-full gap-2 md:flex-row'}>
				<p className={'text-sm text-neutral-900'}>{'No rewards yet'}</p>
			</div>
		);
	}
	return (
		<div className={'grid w-full grid-cols-12 gap-2 md:flex-row'}>
			<div className={'col-span-12 rounded-lg border-2 border-neutral-900 bg-yellow p-4 md:col-span-8'}>
				{props.rewardsData.map((reward, index) => {
					return (
						<div
							key={index}
							className={'font-number flex flex-row gap-2'}>
							<p className={'font-number font-normal'}>
								{reward.rewardEarned.raw === 0n ? (
									formatAmount(0, 2, 2)
								) : (
									<Counter
										value={reward.rewardEarned.normalized}
										decimals={reward.rewardTokenDecimals > 8 ? 8 : reward.rewardTokenDecimals}
									/>
								)}
							</p>
							<p className={'font-number'}>{reward.rewardTokenSymbol}</p>
						</div>
					);
				})}
			</div>
			<div className={'col-span-12 grid w-full gap-2 md:col-span-4'}>
				<button
					onClick={onClaim}
					disabled={
						!provider ||
						toBigInt(props.rewardsData[0]?.rewardEarned?.raw) === 0n ||
						toBigInt(props.rewardsData[0]?.rewardEarned?.raw) >
							toBigInt(props.rewardsData[0]?.rewardEarned?.raw || 0n)
					}
					className={cl(
						'h-10 w-full md:w-full md:min-w-28 rounded-lg border-2 border-neutral-900 text-center',
						'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
						'focus:ring-transparent focus:!border-neutral-900 relative',
						'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
					)}>
					<div
						className={cl(
							'absolute inset-0 flex items-center justify-center transition-opacity',
							claimStatus.pending ? 'opacity-100' : 'opacity-0'
						)}>
						<IconSpinner className={'text-neutral-900'} />
					</div>
					<p className={claimStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Claim'}</p>
				</button>
				<button
					onClick={onClaimAndExit}
					disabled={
						!provider ||
						toBigInt(props.rewardsData[0]?.rewardEarned?.raw) === 0n ||
						toBigInt(props.rewardsData[0]?.rewardEarned?.raw) >
							toBigInt(props.rewardsData[0]?.rewardEarned?.raw || 0n)
					}
					className={cl(
						'h-10 w-full md:w-full md:min-w-28 rounded-lg border-2 border-neutral-900 text-center',
						'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
						'focus:ring-transparent focus:!border-neutral-900 relative',
						'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
					)}>
					<div
						className={cl(
							'absolute inset-0 flex items-center justify-center transition-opacity',
							exitStatus.pending ? 'opacity-100' : 'opacity-0'
						)}>
						<IconSpinner className={'text-neutral-900'} />
					</div>
					<p className={exitStatus.pending ? 'opacity-0' : 'opacity-100 '}>{'Claim & Exit'}</p>
				</button>
			</div>
		</div>
	);
}
