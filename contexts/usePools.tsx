import React, {createContext, useCallback, useContext, useMemo} from 'react';
import {POOLS_LIST} from '@utils/pools';

import type {TDict} from '@builtbymom/web3/types';
import type {TPool} from '@utils/types';

export type TPools = {
	// pools: TDict<TPool>;
	listPools: () => TPool[];
	registerNewPool: (pool: TPool) => void;
};

const defaultProps: TPools = {
	// pools: {},
	listPools: () => [],
	registerNewPool: () => {}
};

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
