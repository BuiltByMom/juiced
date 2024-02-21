import {type ReactElement, useMemo, useState} from 'react';
import {Pool} from 'components/Pool';
import {SearchBar} from 'components/SearchBar';
import {usePools} from 'contexts/usePools';
import {useFetchPrices} from 'hooks/useFetchPrices';

import type {TQuery} from 'components/SearchBar';
import type {TPoolListItem} from '@utils/types';

export default function Pools(): ReactElement {
	const prices = useFetchPrices();
	const {listPools} = usePools();
	const [queryArguments, set_queryArguments] = useState<TQuery>({});

	const poolList = useMemo((): TPoolListItem[] => {
		if (!queryArguments.initialized) {
			return [];
		}
		if (queryArguments.search) {
			return listPools().filter(pool => pool.name.toLocaleLowerCase().includes(queryArguments.search as string));
		}
		if (queryArguments.filter === 'incentive' || queryArguments.filter === undefined) {
			return listPools().sort((a, b) => {
				const sumAIncentives = (a.rewardsData || []).reduce((acc, reward) => acc + reward.valuePerWeek, 0);
				const sumBIncentives = (b.rewardsData || []).reduce((acc, reward) => acc + reward.valuePerWeek, 0);
				return sumBIncentives - sumAIncentives;
			});
		}
		return listPools();
	}, [listPools, queryArguments]);

	return (
		<div>
			<SearchBar
				queryArguments={queryArguments}
				onChange={set_queryArguments}
			/>
			<div className={'mx-auto mb-10 grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-2'}>
				{poolList.map(pool => (
					<Pool
						key={pool.stakingAddress}
						prices={prices}
						pool={pool}
					/>
				))}
			</div>
		</div>
	);
}
