import React, {createContext, useCallback, useContext, useMemo} from 'react';
import {POOLS_LIST} from '@utils/pools';

import type {TDict} from '@builtbymom/web3/types';
import type {TPool} from '@utils/types';

export type TPools = {
	listPools: () => TPool[];
	registerNewPool: (pool: TPool) => void;
};

const defaultProps: TPools = {
	listPools: () => [],
	registerNewPool: () => {}
};

/******************************************************************************
 ** This ugly code is made to handle async data stuff. The pool elements are
 ** fetched when the pool card is mounted, meaning we don't have a central point
 ** to fetch all data, then play with them.
 ** It's all good, unless you want to compare data together.
 **
 ** This bunch of code is used to store stuff in cache when they are made
 ** available and hook them together so we can use them in the components.
 ** For ex: we want to sort by TVL. But we don't know the TVL when the pool
 ** card is mounted. We need to wait for the data to be fetched, then we can
 ** call `registerNewPool` to store the data in the cache. Then, paf, we can
 ** sort by TVL.
 ******************************************************************************/
const POOLS: TDict<TPool> = POOLS_LIST.reduce((acc, pool) => {
	acc[pool.stakingAddress] = pool as TPool;
	return acc;
}, {} as TDict<TPool>);

function registerNewPool(pool: TPool): void {
	POOLS[pool.stakingAddress] = pool;
}

const PoolContext = createContext<TPools>(defaultProps);
export const PoolContextApp = ({children}: {children: React.ReactElement}): React.ReactElement => {
	const listPools = useCallback((): TPool[] => {
		return Object.values(POOLS);
	}, []);

	const contextValue = useMemo(
		(): TPools => ({
			listPools,
			registerNewPool
		}),
		[listPools]
	);

	return <PoolContext.Provider value={contextValue}>{children}</PoolContext.Provider>;
};

export const usePools = (): TPools => useContext(PoolContext);
