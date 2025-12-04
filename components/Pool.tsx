import {type ReactElement, useMemo, useState} from 'react';
import {GridViewPool} from 'components/GridViewPool';
import {ListViewPool} from 'components/ListViewPool';
import {erc20Abi} from 'viem';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {
	decodeAsAddress,
	decodeAsBigInt,
	decodeAsNumber,
	decodeAsString,
	formatWithUnit,
	isZeroAddress,
	toAddress,
	toBigInt,
	toNormalizedBN,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {retrieveConfig} from '@builtbymom/web3/utils/wagmi';
import {useIntervalEffect} from '@react-hookz/web';
import {YVAULT_STAKING_ABI} from '@utils/abi/yVaultStaking.abi';
import {YVAULT_V3_ABI} from '@utils/abi/yVaultV3.abi';
import {readContracts} from '@wagmi/core';

import type {TNormalizedBN, TPrices} from '@builtbymom/web3/types';
import type {TPool, TPoolData, TPoolListItem, TRewardData} from '@utils/types';

export function Pool(props: {
	prices: TPrices;
	pool: TPoolListItem;
	isListView: boolean;
	registerNewPool?: (pool: TPool) => void;
}): ReactElement | null {
	const {registerNewPool, prices, pool, isListView} = props;

	const {address} = useWeb3();
	const [poolData, set_poolData] = useState<TPoolData>({
		stakingTotalSupply: zeroNormalizedBN,
		stakingBalanceOf: zeroNormalizedBN,
		vaultPPS: zeroNormalizedBN,
		tokenBalanceOf: zeroNormalizedBN,
		stakingRewardTokens: []
	});

	const [rewardsData, set_rewardsData] = useState<TRewardData[]>([]);
	const [nonce, set_nonce] = useState<number>(0);
	const [isPoolDataLoading, set_isPoolDataLoading] = useState(true);

	useIntervalEffect(() => set_nonce(nonce + 1), 7000);

	/**************************************************************************
	 ** For a given pool, our first task is to fetch a bunch of onchain info in
	 ** order to display it to the user.
	 ** We cannot use the useContractReads hook directly, as we need to fetch
	 ** multiple pieces of data from the same contract.
	 *************************************************************************/
	const refreshPoolData = useAsyncTrigger(async () => {
		nonce;

		const [_stakingTotalSupply, _stakingBalanceOf, _tokenBalanceOf, _vaultPPS, ..._stakingRewardTokens] =
			await readContracts(retrieveConfig(), {
				allowFailure: true,
				contracts: [
					{
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'totalSupply',
						args: []
					},
					{
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'balanceOf',
						args: [toAddress(address)]
					},
					{
						abi: erc20Abi,
						chainId: pool.chainID,
						address: pool.tokenAddress,
						functionName: 'balanceOf',
						args: [toAddress(address)]
					},
					{
						abi: YVAULT_V3_ABI,
						chainId: pool.chainID,
						address: pool.vaultAddress,
						functionName: 'pricePerShare'
					},
					...([0n, 1n, 2n].map(i => ({
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'rewardTokens',
						args: [i]
					})) as unknown as [])
				]
			});
		const stakingTotalSupply = toNormalizedBN(decodeAsBigInt(_stakingTotalSupply), pool.decimals);
		const stakingBalanceOf = toNormalizedBN(decodeAsBigInt(_stakingBalanceOf), pool.decimals);
		const tokenBalanceOf = toNormalizedBN(decodeAsBigInt(_tokenBalanceOf), pool.decimals);
		const vaultPPS = toNormalizedBN(decodeAsBigInt(_vaultPPS), pool.decimals);
		const stakingRewardTokens = _stakingRewardTokens
			.map(rewardToken => decodeAsAddress(rewardToken))
			.filter(e => !isZeroAddress(e));

		set_poolData({
			stakingTotalSupply,
			stakingBalanceOf: isZeroAddress(address) ? zeroNormalizedBN : stakingBalanceOf,
			stakingRewardTokens,
			tokenBalanceOf: isZeroAddress(address) ? zeroNormalizedBN : tokenBalanceOf,
			vaultPPS
		});

		set_isPoolDataLoading(false);
	}, [address, pool.chainID, pool.decimals, pool.stakingAddress, pool.tokenAddress, pool.vaultAddress, nonce]);

	/**************************************************************************
	 ** Once we have the poolData, we can now grab the rewardsData. In order to
	 ** do this, we need to fetch a bunch of element for each reward token.
	 **
	 ** Thanks to `nonce`, this effect will be triggered every 7 seconds.
	 *************************************************************************/
	const refreshRewardsData = useAsyncTrigger(async () => {
		nonce;

		if (isPoolDataLoading || !Object.keys(prices || {}).length) {
			return;
		}

		if (poolData.stakingRewardTokens.length === 0) {
			set_rewardsData([]);
		}

		const _rewardData = await readContracts(retrieveConfig(), {
			contracts: [
				...poolData.stakingRewardTokens
					.map(rewardToken => [
						...[
							{
								abi: erc20Abi,
								chainId: pool.chainID,
								address: rewardToken,
								functionName: 'symbol'
							},
							{
								abi: erc20Abi,
								chainId: pool.chainID,
								address: rewardToken,
								functionName: 'decimals'
							},
							{
								abi: YVAULT_STAKING_ABI,
								chainId: pool.chainID,
								address: pool.stakingAddress,
								functionName: 'earned',
								args: [toAddress(address), toAddress(rewardToken)]
							},
							{
								abi: YVAULT_STAKING_ABI,
								chainId: pool.chainID,
								address: pool.stakingAddress,
								functionName: 'rewardData',
								args: [toAddress(rewardToken)]
							}
						]
					])
					.flat()
			]
		});

		const rewardsDataChunks: TRewardData[] = [];
		for (let i = 0; i < _rewardData.length; i += 4) {
			const rewardTokenAddress = poolData.stakingRewardTokens[i / 4];
			const rewardTokenSymbol = decodeAsString(_rewardData[i]);
			const rewardTokenDecimals = decodeAsNumber(_rewardData[i + 1]);
			const rewardEarned = toNormalizedBN(decodeAsBigInt(_rewardData[i + 2]), rewardTokenDecimals);
			const rewardData = _rewardData[i + 3].result as unknown as [string, bigint, bigint, bigint, bigint, bigint];
			const rewardsDistributor = toAddress(rewardData[0]);
			const rewardsDuration = Number(rewardData[1]) * 1000;
			const periodFinish = Number(rewardData[2]) * 1000;
			const rewardRate = toNormalizedBN(toBigInt(rewardData[3]), rewardTokenDecimals);
			const lastUpdateTime = Number(rewardData[4]) * 1000;
			const rewardPerTokenStored = toNormalizedBN(toBigInt(rewardData[5]), rewardTokenDecimals);
			const rewardsPerWeek = rewardRate.normalized * Number(rewardData[1]);
			const valuePerWeek = rewardsPerWeek * toNormalizedBN(prices[rewardTokenAddress] || 0, 6).normalized;

			rewardsDataChunks.push({
				rewardTokenAddress: rewardTokenAddress,
				rewardTokenSymbol: rewardTokenSymbol,
				rewardTokenDecimals: rewardTokenDecimals,
				rewardEarned: rewardEarned,
				rewardsPerWeek: rewardsPerWeek,
				valuePerWeek: valuePerWeek,
				rewardData: {
					rewardsDistributor,
					rewardsDuration,
					periodFinish,
					rewardRate,
					lastUpdateTime,
					rewardPerTokenStored
				},
				isExpired: periodFinish < Date.now()
			});
		}

		set_rewardsData(rewardsDataChunks);

		const actualRewards = rewardsDataChunks.filter(data => !data.isExpired);
		const isActualRewards = actualRewards.length > 0;

		let totalIncentivesValue = 0;
		for (const reward of actualRewards) {
			const tokenPrice = prices?.[reward.rewardTokenAddress] || 0;
			totalIncentivesValue += reward.rewardsPerWeek * toNormalizedBN(tokenPrice, 6).normalized;
		}

		const tokenPrice = prices?.[pool.tokenAddress] || 0;
		const totalPoolSupply = poolData.stakingTotalSupply.normalized * toNormalizedBN(tokenPrice, 6).normalized;

		const apr =
			isActualRewards && totalIncentivesValue && totalPoolSupply
				? ((totalIncentivesValue / 7) * 365) / totalPoolSupply
				: 0;

		registerNewPool?.({
			...pool,
			stakingTotalSupply: poolData.stakingTotalSupply,
			stakingBalanceOf: poolData.stakingBalanceOf,
			stakingRewardTokens: poolData.stakingRewardTokens,
			tokenBalanceOf: poolData.tokenBalanceOf,
			vaultPPS: poolData.vaultPPS,
			rewardsData: rewardsDataChunks,
			totalIncentivesValue,
			totalPoolSupply,
			apr,
			isFetched: true
		});
	}, [
		nonce,
		poolData.stakingRewardTokens,
		poolData.stakingTotalSupply,
		poolData.stakingBalanceOf,
		poolData.tokenBalanceOf,
		poolData.vaultPPS,
		registerNewPool,
		pool,
		prices,
		address,
		isPoolDataLoading
	]);

	/**************************************************************************
	 ** Converts the deposited shares into the underlying token:
	 ** I deposited 100 DAI, I got 99 shares.
	 ** I want to convert 99 shares into the current value in DAI.
	 *************************************************************************/
	const depositedInToken = useMemo((): TNormalizedBN => {
		return toNormalizedBN(
			((poolData.stakingBalanceOf.raw || 0n) * (poolData.vaultPPS.raw || 0n)) / toBigInt(10 ** pool.decimals),
			pool.decimals
		);
	}, [poolData.stakingBalanceOf.raw, poolData.vaultPPS.raw, pool.decimals]);

	/**************************************************************************
	 ** Simple memo to format the list of rewards into a string without
	 ** overloading the UI logic part.
	 *************************************************************************/
	const incentiveListString = useMemo(() => {
		if (poolData.stakingRewardTokens.length === 0) {
			return 'N/A';
		}
		return rewardsData
			.map(
				reward =>
					`${formatWithUnit(reward.rewardsPerWeek, 0, 2, {
						locales: ['en-US']
					})} ${reward.rewardTokenSymbol}`
			)
			.join(' + ');
	}, [poolData.stakingRewardTokens.length, rewardsData]);

	/**************************************************************************
	 ** Compute the total value locked in the pool as a simple number that can
	 ** be displayed to the user.
	 *************************************************************************/
	const totalPoolSupply = useMemo((): number => {
		const tokenPrice = prices?.[pool.tokenAddress] || 0;
		return poolData.stakingTotalSupply.normalized * toNormalizedBN(tokenPrice, 6).normalized;
	}, [poolData.stakingTotalSupply.normalized, pool.tokenAddress, prices]);

	/**************************************************************************
	 ** Check if pool has any actual rewards
	 *************************************************************************/
	const actualRewards = rewardsData.filter(data => !data.isExpired);
	const isActualRewards = actualRewards.length > 0;

	/**************************************************************************
	 ** Compute the total value of the incentives for the pool as a simple
	 ** number that can be displayed to the user.
	 *************************************************************************/
	const totalIncentivesValue = useMemo((): number => {
		let sum = 0;
		for (const reward of actualRewards) {
			const tokenPrice = prices?.[reward.rewardTokenAddress] || 0;
			sum += reward.rewardsPerWeek * toNormalizedBN(tokenPrice, 6).normalized;
		}
		return sum;
	}, [prices, actualRewards]);

	/**************************************************************************
	 ** Compute the value of the rewards that can be claimed by the user.
	 ** If no user is connected, we return 0.
	 *************************************************************************/
	const totalClaimableForUser = useMemo((): number => {
		if (isZeroAddress(address)) {
			return 0;
		}
		let sum = 0;
		for (const reward of rewardsData) {
			const tokenPrice = prices?.[reward.rewardTokenAddress] || 0;
			sum += reward.rewardEarned.normalized * toNormalizedBN(tokenPrice, 6).normalized;
		}
		return sum;
	}, [prices, rewardsData, address]);

	/**************************************************************************
	 ** Compute the APR for the pool.
	 ** If no totalIncentivesValue and totalPoolSupply or it's an expired pool, we return 0.
	 *************************************************************************/
	const apr = useMemo(
		() =>
			isActualRewards && totalIncentivesValue && totalPoolSupply
				? (((totalIncentivesValue / 7) * 365) / totalPoolSupply) * 100
				: 0,
		[totalIncentivesValue, totalPoolSupply, isActualRewards]
	);

	/**************************************************************************
	 ** registerNewPool prop provided only from list/grid view
	 *************************************************************************/
	const isSeparatePage = !registerNewPool;

	/**************************************************************************
	 ** UI
	 *************************************************************************/
	if (!isActualRewards && !totalClaimableForUser && !depositedInToken.raw && !isSeparatePage) {
		// return null;
	}

	if (isListView) {
		return (
			<ListViewPool
				totalIncentivesValue={totalIncentivesValue}
				incentiveListString={incentiveListString}
				totalPoolSupply={totalPoolSupply}
				depositedInToken={depositedInToken}
				totalClaimableForUser={totalClaimableForUser}
				poolData={poolData}
				rewardsData={rewardsData}
				refreshPoolData={refreshPoolData}
				refreshRewardsData={refreshRewardsData}
				shouldBeHidden={!isActualRewards && !totalClaimableForUser && !depositedInToken.raw && !isSeparatePage}
				pool={pool}
				apr={apr}
			/>
		);
	}
	return (
		<GridViewPool
			totalIncentivesValue={totalIncentivesValue}
			incentiveListString={incentiveListString}
			totalPoolSupply={totalPoolSupply}
			depositedInToken={depositedInToken}
			totalClaimableForUser={totalClaimableForUser}
			poolData={poolData}
			rewardsData={rewardsData}
			refreshPoolData={refreshPoolData}
			refreshRewardsData={refreshRewardsData}
			shouldBeHidden={!isActualRewards && !totalClaimableForUser && !depositedInToken.raw && !isSeparatePage}
			pool={pool}
			apr={apr}
		/>
	);
}
