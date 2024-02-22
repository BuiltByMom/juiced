import {toAddress} from '@builtbymom/web3/utils';

import type {TPoolListItem} from './types';

export const POOLS_LIST: TPoolListItem[] = [
	{
		name: 'WETH',
		poolName: 'apxETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x1eea11c09eb446261739bbd1315992c3632960df'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x9ba021b0a9b958b5e75ce9f6dff97c7ee52cb3e6'),
		vaultAddress: toAddress('0x437D41B2EBEF15a91618f4Bf010Fa4751bb48Be6'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x05a6344E69B66cb9d3E4eDaf6f9aA32223942457')
	},
	{
		name: 'WETH',
		poolName: 'wstETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x3ba6a019ed5541b5f5555d8593080042cf3ae5f4'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0'),
		vaultAddress: toAddress('0x91603C7fb539f2DA2da93Ba6Bec696A47e46bBA2'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xF85128a6784d25EEE893923e239901ba04d623ff')
	},
	{
		name: 'WETH',
		poolName: 'mevETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x6a511d452423537da52bc18b61305966473b8711'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x24ae2da0f361aa4be46b48eb19c91e02c5e4f27e'),
		vaultAddress: toAddress('0x5b88a0DDf1Ca18E50E7A7Cd86EEe441ae7d51eB5'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xC8b003a10A2e527be57491B7961930AE6f25b0Ad')
	},
	{
		name: 'WETH',
		poolName: 'xETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x6c9d12a97abc79410e49a3d50f233ad428a81f8c'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0xe063f04f280c60aeca68b38341c2eecbec703ae2'),
		vaultAddress: toAddress('0xFf8b9980fdA386cafAAFaB472963C4Cb5fb8C412'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xcb3c41DF00160DE0536D6C4511511d9CE7D943f3')
	},
	{
		name: 'WETH',
		poolName: 'csETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0xe3fbb8ca68401e08556746e5656937f4f2a89e7d'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x5d74468b69073f809d4fae90afec439e69bf6263'),
		vaultAddress: toAddress('0x5ff1bA7273968c4a166CA99D79DF9F9ad712091b'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xAD41e289F7824B0B333E8d6784D48FE1446af0dd')
	},
	{
		name: 'WETH',
		poolName: 'dETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0xcff6231d6dcd52d98f1ec1afec7063962fc3092f'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x3d1e5cf16077f349e999d6b21a4f646e83cd90c5'),
		vaultAddress: toAddress('0x9C3a4C14a249504b4CDCf5c27867Be790C92BB05'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x9B5E902723FE034E3d32fE4f35285936582eB141')
	},
	{
		name: 'WETH',
		poolName: 'uniETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x320ea0fe27b06f94bd464997530a4a9ec49d2472'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0xf1376bcef0f78459c0ed0ba5ddce976f1ddf51f4'),
		vaultAddress: toAddress('0x2c517bF1Db472ab1D65f0d776b7D947986C76ECf'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0xf3c1f681e974144880dCc5E3A41806AEA88aae8E')
	},
	{
		name: 'WETH',
		poolName: 'mpETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x580d779cd5c5667357647104e1898b17f1550c52'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0x48afbbd342f64ef8a9ab1c143719b63c2ad81710'),
		vaultAddress: toAddress('0xE7E1043eA932DBAA7De79450824a92f40481c82b'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x011870D9bB22f529c91923D4DEe9A7a7B223C995')
	},
	{
		name: 'WETH',
		poolName: 'ezETH / WETH',
		tokenSymbol: 'WETH',
		decimals: 18,
		chainID: 1,
		poolAddress: toAddress('0x95af0f183cee1d797c921f53090c73f310610e73'),
		quoteAddress: toAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
		collateralAddress: toAddress('0xbf5495efe5db9ce00f80364c8b423567e58d2110'),
		vaultAddress: toAddress('0xF543Fb92a316885f345319257efb3b444Dcb5284'),
		tokenAddress: toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
		stakingAddress: toAddress('0x191EF10B5981a0C3d967DAA04bD5cF6d3804090b')
	}
];
