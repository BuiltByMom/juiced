import {zeroAddress} from 'viem';
import {toAddress} from '@builtbymom/web3/utils';

import type {TPoolListItem} from './types';

export const POOLS_LIST: TPoolListItem[] = [
	{
		name: 'wETH',
		poolName: 'apxETH / WETH',
		tokenSymbol: 'wETH',
		decimals: 18,
		chainID: 1337,
		poolAddress: toAddress('0x1eea11c09eb446261739bbd1315992c3632960df'),
		vaultAddress: toAddress('0x437D41B2EBEF15a91618f4Bf010Fa4751bb48Be6'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x05a6344E69B66cb9d3E4eDaf6f9aA32223942457')
	},

	{
		name: 'DAI',
		tokenSymbol: 'DAI',
		poolName: 'DAI/Something',
		decimals: 18,
		chainID: 1,
		poolAddress: zeroAddress,
		vaultAddress: toAddress('0xe24BA27551aBE96Ca401D39761cA2319Ea14e3CB'), //yvDAI
		tokenAddress: toAddress('0x6B175474E89094C44Da98b954EedeAC495271d0F'), //DAI
		stakingAddress: toAddress('0x54C6b2b293297e65b1d163C3E8dbc45338bfE443') //stakedDAI
	},
	{
		name: 'wETH',
		tokenSymbol: 'wETH',
		poolName: 'wETH/Something',
		decimals: 18,
		chainID: 1,
		poolAddress: zeroAddress,
		vaultAddress: toAddress('0x503e0BaB6acDAE73eA7fb7cf6Ae5792014dbe935'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x0Ed535037c013c3628512980C169Ed59Eb805B49')
	},
	{
		name: 'wstETH/wETH',
		poolName: 'AJNA WSTETH/WETH',
		tokenSymbol: 'wETH',
		decimals: 18,
		chainID: 1,
		poolAddress: zeroAddress,
		vaultAddress: toAddress('0x91603C7fb539f2DA2da93Ba6Bec696A47e46bBA2'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xF85128a6784d25EEE893923e239901ba04d623ff')
	}

	// {
	// 	name: 'WETH-Anvil',
	// 	tokenSymbol: 'WETH',
	// 	decimals: 18,
	// 	chainID: 31337,
	// 	vaultAddress: toAddress('0x1EeA11C09eB446261739bBd1315992C3632960DF'), //yvDAI
	// 	tokenAddress: toAddress('0x6B175474E89094C44Da98b954EedeAC495271d0F'), //DAI
	// 	stakingAddress: toAddress('0x54C6b2b293297e65b1d163C3E8dbc45338bfE443') //stakedDAI
	// }
];
