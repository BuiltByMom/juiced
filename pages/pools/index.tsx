import {type ReactElement, useEffect, useMemo, useState} from 'react';
import {Pool} from 'components/Pool';
import {SearchBar} from 'components/SearchBar';
import {usePools} from 'contexts/usePools';
import {useFetchPrices} from 'hooks/useFetchPrices';
import {cl, toNormalizedBN} from '@builtbymom/web3/utils';
import {IconGrid} from '@icons/IconGrid';
import {IconList} from '@icons/IconList';
import {useLocalStorageValue} from '@react-hookz/web';

import type {TQuery} from 'components/SearchBar';
import type {TPoolListItem} from '@utils/types';

function ListViewHeader({
	isListView,
	updateListView
}: {
	isListView: boolean;
	updateListView: (value: boolean) => void;
}): ReactElement {
	return (
		<div
			className={cl(
				'hidden md:flex flex-row gap-4 px-10',
				isListView ? 'col-span-1' : 'col-span-1 lg:col-span-2 -mb-4'
			)}>
			<div
				className={cl(
					'w-4/12 items-center justify-between',
					isListView ? '' : 'invisible pointer-events-none'
				)}>
				<b className={'text-xs'}>{'Pool'}</b>
			</div>
			<div className={cl('grid w-4/12 grid-cols-7 gap-2', isListView ? '' : 'invisible pointer-events-none')}>
				<button
					onClick={() => document.getElementById('trigger-filterIncentive')?.click()}
					className={'col-span-3 text-left text-xs'}>
					{'Incentives'}
				</button>
				<button
					onClick={() => document.getElementById('trigger-filterTVL')?.click()}
					className={'col-span-2 text-left text-xs'}>
					{'TVL'}
				</button>
				<button
					onClick={() => document.getElementById('trigger-filterAPR')?.click()}
					className={'col-span-2 text-left text-xs'}>
					{'APR'}
				</button>
			</div>
			<div
				className={cl('grid w-4/12 grid-cols-5 gap-2 pl-4', isListView ? '' : 'invisible pointer-events-none')}>
				<button
					onClick={() => document.getElementById('trigger-filterDeposited')?.click()}
					className={'col-span-3 text-left text-xs'}>
					{'Your deposit'}
				</button>
				<button
					onClick={() => document.getElementById('trigger-filterClaimable')?.click()}
					className={'col-span-2 text-left text-xs'}>
					{'Claimable'}
				</button>
			</div>
			<div className={'relative flex w-20 flex-row justify-end gap-4 text-right'}>
				<IconGrid
					className={cl(
						'size-4 cursor-pointer text-neutral-900 absolute transition-opacity',
						isListView ? 'pointer-events-auto' : 'opacity-0 pointer-events-none'
					)}
					onClick={() => updateListView(!isListView)}
				/>
				<IconList
					className={cl(
						'size-4 cursor-pointer text-neutral-900 absolute transition-opacity',
						isListView ? 'opacity-0 pointer-events-none' : 'pointer-events-auto'
					)}
					onClick={() => updateListView(!isListView)}
				/>
			</div>
		</div>
	);
}

export default function Pools(): ReactElement {
	const listView = useLocalStorageValue('isListView', {
		defaultValue: false,
		initializeWithValue: true
	});
	const prices = useFetchPrices();
	const {listPools} = usePools();
	const [queryArguments, set_queryArguments] = useState<TQuery>({});
	const [isListView, set_isListView] = useState(false);

	const poolList = useMemo((): TPoolListItem[] => {
		if (!queryArguments.initialized) {
			return [];
		}
		if (queryArguments.search) {
			return listPools().filter(
				pool =>
					pool.poolAddress.toLocaleLowerCase().includes(queryArguments.search as string) ||
					pool.poolName.toLocaleLowerCase().includes(queryArguments.search as string)
			);
		}
		if (queryArguments.filter === 'incentive') {
			return listPools().sort((a, b) => {
				const sumAIncentives = (a.rewardsData || []).reduce((acc, reward) => acc + reward.valuePerWeek, 0);
				const sumBIncentives = (b.rewardsData || []).reduce((acc, reward) => acc + reward.valuePerWeek, 0);
				return sumBIncentives - sumAIncentives;
			});
		}
		if (queryArguments.filter === 'claimable') {
			return listPools().sort((a, b) => {
				const sumAClaimable = (a.rewardsData || []).reduce(
					(acc, reward) =>
						acc +
						(reward.rewardEarned?.normalized || 0) *
							toNormalizedBN(prices[reward.rewardTokenAddress] || 0, 6).normalized,
					0
				);
				const sumBClaimable = (b.rewardsData || []).reduce(
					(acc, reward) =>
						acc +
						(reward.rewardEarned?.normalized || 0) *
							toNormalizedBN(prices[reward.rewardTokenAddress] || 0, 6).normalized,
					0
				);
				return sumBClaimable - sumAClaimable;
			});
		}
		if (queryArguments.filter === 'deposited') {
			return listPools().sort((a, b) => {
				const aDeposited =
					(a.stakingTotalSupply?.normalized || 0) * toNormalizedBN(prices[a.tokenAddress] || 0, 6).normalized;
				const bDeposited =
					(b.stakingTotalSupply?.normalized || 0) * toNormalizedBN(prices[a.tokenAddress] || 0, 6).normalized;
				return bDeposited - aDeposited;
			});
		}
		if (queryArguments.filter === 'tvl') {
			return listPools().sort((a, b) => {
				const aTVL =
					(a.stakingTotalSupply?.normalized || 0) * toNormalizedBN(prices[a.tokenAddress] || 0, 6).normalized;
				const bTVL =
					(b.stakingTotalSupply?.normalized || 0) * toNormalizedBN(prices[b.tokenAddress] || 0, 6).normalized;
				return bTVL - aTVL;
			});
		}
		return listPools();
	}, [listPools, queryArguments, prices]);

	useEffect(() => {
		set_isListView(Boolean(listView.value));
	}, [listView.value]);

	return (
		<div>
			<SearchBar
				queryArguments={queryArguments}
				onChange={set_queryArguments}
			/>
			<div
				key={isListView ? 'list' : 'grid'}
				id={isListView ? 'list' : 'grid'}
				className={cl(
					'mx-auto mb-10 grid w-full max-w-6xl grid-cols-1 mt-4',
					isListView ? 'gap-2 lg:grid-cols-1' : 'gap-6 lg:grid-cols-2'
				)}>
				<ListViewHeader
					isListView={isListView}
					updateListView={listView.set}
				/>
				{poolList.map(pool => (
					<Pool
						key={pool.stakingAddress}
						listView={isListView}
						prices={prices}
						pool={pool}
					/>
				))}
			</div>
		</div>
	);
}
