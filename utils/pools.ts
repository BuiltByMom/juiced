import {zeroAddress} from 'viem';
import {toAddress} from '@builtbymom/web3/utils';

import type {TPoolListItem} from './types';

export const POOLS_LIST: TPoolListItem[] = [
	{
		name: 'wETH',
		poolName: 'apxETH / WETH',
		tokenSymbol: 'wETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x1eea11c09eb446261739bbd1315992c3632960df'),
		vaultAddress: toAddress('0x437D41B2EBEF15a91618f4Bf010Fa4751bb48Be6'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x05a6344E69B66cb9d3E4eDaf6f9aA32223942457')
	},
	{
		name: 'wETH',
		poolName: 'WSTETH / WETH',
		tokenSymbol: 'wETH',
		decimals: 18,
		chainID: 1,
		poolAddress: zeroAddress,
		vaultAddress: toAddress('0x91603C7fb539f2DA2da93Ba6Bec696A47e46bBA2'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xF85128a6784d25EEE893923e239901ba04d623ff')
	}
];
