import {type ReactElement, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ListViewHeader} from 'components/ListViewHeader';
import {LottieAnimation} from 'components/LottieAnimation';
import {Pool} from 'components/Pool';
import {SearchBar} from 'components/SearchBar';
import {useFetchPrices} from 'hooks/useFetchPrices';
import {cl, toNormalizedBN} from '@builtbymom/web3/utils';
import {IconSpinner} from '@icons/IconSpinner';
import {useLocalStorageValue} from '@react-hookz/web';
import {POOLS_LIST} from '@utils/pools';

import earnLottie from '../../public/animations/earn.json';

import type {TQuery} from 'components/SearchBar';
import type {TDict} from '@builtbymom/web3/types';
import type {TPool, TPoolListItem} from '@utils/types';

export default function Pools(): ReactElement {
	const listView = useLocalStorageValue('isListView', {
		defaultValue: false,
		initializeWithValue: true
	});
	const prices = useFetchPrices();

	const [queryArguments, set_queryArguments] = useState<TQuery>({});
	const [isListView, set_isListView] = useState(false);
	const [poolsData, set_poolsData] = useState<TDict<TPool>>({});
	const poolListRef = useRef<any>();

	const registerNewPool = useCallback((pool: TPool): void => {
		set_poolsData(prevState => {
			return {...prevState, [pool.stakingAddress]: pool};
		});
	}, []);

	const isAllPoolsLoaded =
		Object.keys(poolsData).length === POOLS_LIST.length && Object.values(poolsData).every(pool => pool.isFetched);

	const poolList = useMemo((): TPoolListItem[] => {
		if (!isAllPoolsLoaded) {
			return POOLS_LIST;
		}

		const clonedPools = [...POOLS_LIST];

		if (!queryArguments.initialized) {
			return [];
		}
		if (queryArguments.search) {
			return clonedPools.filter(
				pool =>
					pool.poolAddress.toLocaleLowerCase().includes(queryArguments.search as string) ||
					pool.poolName.toLocaleLowerCase().includes(queryArguments.search as string)
			);
		}
		if (queryArguments.filter === 'incentive') {
			return clonedPools.sort((a, b) => {
				const poolAData = poolsData[a.stakingAddress];
				const poolBData = poolsData[b.stakingAddress];

				return poolBData.totalIncentivesValue - poolAData.totalIncentivesValue;
			});
		}
		if (queryArguments.filter === 'claimable') {
			return clonedPools.sort((a, b) => {
				const poolAData = poolsData[a.stakingAddress];
				const poolBData = poolsData[b.stakingAddress];

				const sumAClaimable = (poolAData.rewardsData || []).reduce(
					(acc, reward) =>
						acc +
						(reward.rewardEarned?.normalized || 0) *
							toNormalizedBN(prices[reward.rewardTokenAddress] || 0, 6).normalized,
					0
				);
				const sumBClaimable = (poolBData.rewardsData || []).reduce(
					(acc, reward) =>
						acc +
						(reward.rewardEarned?.normalized || 0) *
							toNormalizedBN(prices[reward.rewardTokenAddress] || 0, 6).normalized,
					0
				);
				return sumBClaimable - sumAClaimable;
			});
		}
		if (queryArguments.filter === 'apr') {
			return clonedPools.sort((a, b) => {
				const poolAData = poolsData[a.stakingAddress];
				const poolBData = poolsData[b.stakingAddress];

				return poolBData.apr - poolAData.apr;
			});
		}

		if (queryArguments.filter === 'tvl') {
			return clonedPools.sort((a, b) => {
				const poolAData = poolsData[a.stakingAddress];
				const poolBData = poolsData[b.stakingAddress];

				const aTVL =
					(poolAData.stakingTotalSupply?.normalized || 0) *
					toNormalizedBN(prices[a.tokenAddress] || 0, 6).normalized;
				const bTVL =
					(poolBData.stakingTotalSupply?.normalized || 0) *
					toNormalizedBN(prices[b.tokenAddress] || 0, 6).normalized;
				return bTVL - aTVL;
			});
		}

		/**************************************************************************
		 ** Default filter is queryArguments.filter === 'deposited'
		 *************************************************************************/
		return clonedPools.sort((a, b) => {
			const poolAData = poolsData[a.stakingAddress];
			const poolBData = poolsData[b.stakingAddress];

			const aDeposited = poolAData.stakingBalanceOf?.normalized || 0;
			const bDeposited = poolBData.stakingBalanceOf?.normalized || 0;

			return bDeposited - aDeposited || poolBData.apr - poolAData.apr;
		});
	}, [queryArguments, prices, poolsData, isAllPoolsLoaded]);

	useEffect(() => {
		set_isListView(Boolean(listView.value));
	}, [listView.value]);

	return (
		<div>
			<SearchBar
				queryArguments={queryArguments}
				onChange={set_queryArguments}
			/>

			{!isAllPoolsLoaded && (
				<div className={'mt-16 flex justify-center'}>
					<IconSpinner className={'text-neutral-900'} />
				</div>
			)}

			<div
				key={isListView ? 'list' : 'grid'}
				id={isListView ? 'list' : 'grid'}
				ref={poolListRef}
				className={cl(
					'mx-auto mb-10 grid w-full max-w-6xl grid-cols-1 mt-4',
					isListView ? 'gap-2 lg:grid-cols-1' : 'gap-6 lg:grid-cols-2',
					!isAllPoolsLoaded ? 'hidden' : ''
				)}>
				<ListViewHeader
					isListView={isListView}
					updateListView={listView.set}
				/>
				{poolList.map(pool => (
					<Pool
						key={pool.stakingAddress}
						isListView={isListView}
						prices={prices}
						pool={pool}
						registerNewPool={registerNewPool}
					/>
				))}
			</div>
			{isAllPoolsLoaded && poolListRef.current?.children.length === 1 && (
				<div className={'mx-auto w-full max-w-6xl'}>
					<div
						className={
							'flex flex-col overflow-hidden rounded-lg border-4 border-neutral-900 bg-beige md:flex-row'
						}>
						<div
							className={
								'flex size-full flex-col justify-between gap-4 px-4 py-6 md:w-1/2 md:gap-8 md:p-10'
							}>
							<div className={'flex flex-col gap-4 md:gap-8'}>
								<h1 className={'font-monument text-3xl font-bold md:text-6xl'}>{'Come back later!'}</h1>
								<p className={'text-base leading-8 md:text-lg md:leading-8'}>
									{
										"No vaults available? Sit tight! We're brewing up more juicy incentives. Soon, you'll be sipping on those sweet yields. Patience now, profits later!"
									}
								</p>
							</div>
						</div>
						<div className={'pointer-events-none w-full md:w-1/2'}>
							<LottieAnimation
								animationData={earnLottie}
								className={'h-[224px] bg-blue md:h-[444px]'}
							/>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
