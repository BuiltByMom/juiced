import {type ReactElement, useMemo, useState} from 'react';
import {Pool} from 'components/Pool';
import {SearchBar} from 'components/SearchBar';
import {useFetchPrices} from 'hooks/useFetchPrices';
import {POOLS_LIST} from '@utils/pools';

import type {TQuery} from 'components/SearchBar';
import type {TPoolListItem} from '@utils/types';

export default function Pools(): ReactElement {
	const prices = useFetchPrices();
	const [queryArguments, set_queryArguments] = useState<TQuery>({});

	const poolList = useMemo((): TPoolListItem[] => {
		if (!queryArguments.initialized) {
			return [];
		}
		if (queryArguments.search) {
			return POOLS_LIST.filter(pool => pool.name.toLocaleLowerCase().includes(queryArguments.search as string));
		}
		if (queryArguments.filter === 'incentive') {
			console.log('TODO: Sort by incentive');
			return POOLS_LIST;
		}
		return POOLS_LIST;
	}, [queryArguments]);

	return (
		<div>
			<SearchBar
				queryArguments={queryArguments}
				onChange={set_queryArguments}
			/>
			<div className={'mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-2'}>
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
