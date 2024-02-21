import {type ReactElement, useMemo, useState} from 'react';
import {toast} from 'react-hot-toast';
import {Tabs} from 'components/Tabs';
import {usePools} from 'contexts/usePools';
import {erc20ABI, readContracts} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {
	copyToClipboard,
	decodeAsAddress,
	decodeAsBigInt,
	decodeAsNumber,
	decodeAsString,
	formatAmount,
	formatWithUnit,
	isZeroAddress,
	toAddress,
	toBigInt,
	toNormalizedBN,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {IconLink} from '@icons/IconLink';
import {useIntervalEffect} from '@react-hookz/web';
import {YVAULT_STAKING_ABI} from '@utils/abi/yVaultStaking.abi';
import {YVAULT_V3_ABI} from '@utils/abi/yVaultV3.abi';
import {toSafeChainID} from '@utils/helpers';
import {Counter} from '@common/Counter';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TNormalizedBN, TPrices} from '@builtbymom/web3/types';
import type {TPoolData, TPoolListItem, TRewardData} from '@utils/types';

export function Pool(props: {prices: TPrices; pool: TPoolListItem}): ReactElement {
	const {registerNewPool} = usePools();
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

	useIntervalEffect(() => set_nonce(nonce + 1), 7000);

	/**************************************************************************
	 ** For a given pool, our first task is to fetch a bunch of onchain info in
	 ** order to display it to the user.
	 ** We cannot use the useContractReads hook directly, as we need to fetch
	 ** multiple pieces of data from the same contract.
	 *************************************************************************/
	const refreshPoolData = useAsyncTrigger(async () => {
		nonce;
		console.log('refresh pool data');
		const [_stakingTotalSupply, _stakingBalanceOf, _tokenBalanceOf, _vaultPPS, ..._stakingRewardTokens] =
			await readContracts({
				allowFailure: true,
				contracts: [
					{
						abi: YVAULT_STAKING_ABI,
						chainId: props.pool.chainID,
						address: props.pool.stakingAddress,
						functionName: 'totalSupply'
					},
					{
						abi: YVAULT_STAKING_ABI,
						chainId: props.pool.chainID,
						address: props.pool.stakingAddress,
						functionName: 'balanceOf',
						args: [toAddress(address)]
					},
					{
						abi: erc20ABI,
						chainId: props.pool.chainID,
						address: props.pool.tokenAddress,
						functionName: 'balanceOf',
						args: [toAddress(address)]
					},
					{
						abi: YVAULT_V3_ABI,
						chainId: props.pool.chainID,
						address: props.pool.vaultAddress,
						functionName: 'pricePerShare'
					},
					...[0n, 1n, 2n].map(i => ({
						abi: YVAULT_STAKING_ABI,
						chainId: props.pool.chainID,
						address: props.pool.stakingAddress,
						functionName: 'rewardTokens',
						args: [i]
					}))
				]
			});
		const stakingTotalSupply = toNormalizedBN(decodeAsBigInt(_stakingTotalSupply), props.pool.decimals);
		const stakingBalanceOf = toNormalizedBN(decodeAsBigInt(_stakingBalanceOf), props.pool.decimals);
		const tokenBalanceOf = toNormalizedBN(decodeAsBigInt(_tokenBalanceOf), props.pool.decimals);
		const vaultPPS = toNormalizedBN(decodeAsBigInt(_vaultPPS), props.pool.decimals);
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
	}, [
		address,
		props.pool.chainID,
		props.pool.decimals,
		props.pool.stakingAddress,
		props.pool.tokenAddress,
		props.pool.vaultAddress,
		nonce
	]);

	/**************************************************************************
	 ** Once we have the poolData, we can now grab the rewardsData. In order to
	 ** do this, we need to fetch a bunch of element for each reward token.
	 **
	 ** Thanks to `nonce`, this effect will be triggered every 7 seconds.
	 *************************************************************************/
	const refreshRewardsData = useAsyncTrigger(async () => {
		nonce;
		console.log('refreshRewardsData');
		if (poolData.stakingRewardTokens.length === 0) {
			set_rewardsData([]);
		}

		const rewardTokensData = await readContracts({
			contracts: [
				...poolData.stakingRewardTokens
					.map(rewardToken => [
						...[
							{
								abi: erc20ABI,
								chainId: props.pool.chainID,
								address: rewardToken,
								functionName: 'symbol'
							},
							{
								abi: erc20ABI,
								chainId: props.pool.chainID,
								address: rewardToken,
								functionName: 'decimals'
							},
							{
								abi: YVAULT_STAKING_ABI,
								chainId: props.pool.chainID,
								address: props.pool.stakingAddress,
								functionName: 'earned',
								args: [toAddress(address), toAddress(rewardToken)]
							},
							{
								abi: YVAULT_STAKING_ABI,
								chainId: props.pool.chainID,
								address: props.pool.stakingAddress,
								functionName: 'rewardData',
								args: [toAddress(rewardToken)]
							}
						]
					])
					.flat()
			]
		});

		const rewardsDataChunks: TRewardData[] = [];
		for (let i = 0; i < rewardTokensData.length; i += 4) {
			const rewardTokenAddress = poolData.stakingRewardTokens[i / 4];
			const rewardTokenSymbol = decodeAsString(rewardTokensData[i]);
			const rewardTokenDecimals = decodeAsNumber(rewardTokensData[i + 1]);
			const rewardEarned = toNormalizedBN(decodeAsBigInt(rewardTokensData[i + 2]), rewardTokenDecimals);
			const rewardData = rewardTokensData[i + 3].result as [string, bigint, bigint, bigint, bigint, bigint];
			const rewardsDistributor = toAddress(rewardData[0]);
			const rewardsDuration = toBigInt(rewardData[1]);
			const periodFinish = toBigInt(rewardData[2]);
			const rewardRate = toNormalizedBN(toBigInt(rewardData[3]), props.pool.decimals);
			const lastUpdateTime = toBigInt(rewardData[4]);
			const rewardPerTokenStored = toNormalizedBN(toBigInt(rewardData[5]), props.pool.decimals);
			const rewardsPerWeek = rewardRate.normalized * Number(rewardsDuration);
			const valuePerWeek = rewardsPerWeek * toNormalizedBN(props.prices[rewardTokenAddress] || 0, 6).normalized;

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
				}
			});
		}

		set_rewardsData(rewardsDataChunks);
		registerNewPool({
			...props.pool,
			stakingTotalSupply: poolData.stakingTotalSupply,
			stakingBalanceOf: poolData.stakingBalanceOf,
			stakingRewardTokens: poolData.stakingRewardTokens,
			tokenBalanceOf: poolData.tokenBalanceOf,
			vaultPPS: poolData.vaultPPS,
			rewardsData: rewardsDataChunks
		});
	}, [
		nonce,
		poolData.stakingRewardTokens,
		poolData.stakingTotalSupply,
		poolData.stakingBalanceOf,
		poolData.tokenBalanceOf,
		poolData.vaultPPS,
		registerNewPool,
		props.pool,
		props.prices,
		address
	]);

	/**************************************************************************
	 ** Converts the deposited shares into the underlying token:
	 ** I deposited 100 DAI, I got 99 shares.
	 ** I want to convert 99 shares into the current value in DAI.
	 *************************************************************************/
	const depositedInToken = useMemo((): TNormalizedBN => {
		return toNormalizedBN(
			((poolData.stakingBalanceOf.raw || 0n) * (poolData.vaultPPS.raw || 0n)) /
				toBigInt(10 ** props.pool.decimals),
			props.pool.decimals
		);
	}, [poolData.stakingBalanceOf.raw, poolData.vaultPPS.raw, props.pool.decimals]);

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
		const tokenPrice = props?.prices?.[props.pool.tokenAddress] || 0;
		return poolData.stakingTotalSupply.normalized * toNormalizedBN(tokenPrice, 6).normalized;
	}, [poolData.stakingTotalSupply.normalized, props.pool.tokenAddress, props?.prices]);

	/**************************************************************************
	 ** Compute the total value of the incentives for the pool as a simple
	 ** number that can be displayed to the user.
	 *************************************************************************/
	const totalIncentivesValue = useMemo((): number => {
		let sum = 0;
		for (const reward of rewardsData) {
			const tokenPrice = props?.prices?.[reward.rewardTokenAddress] || 0;
			sum += reward.rewardsPerWeek * toNormalizedBN(tokenPrice, 6).normalized;
		}
		return sum;
	}, [props.prices, rewardsData]);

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
			const tokenPrice = props?.prices?.[reward.rewardTokenAddress] || 0;
			sum += reward.rewardEarned.normalized * toNormalizedBN(tokenPrice, 6).normalized;
		}
		return sum;
	}, [props.prices, rewardsData, address]);

	/**************************************************************************
	 ** UI
	 *************************************************************************/
	return (
		<div className={'flex flex-col gap-6 rounded-lg border-4 border-neutral-900 bg-beige px-9 py-8'}>
			<div className={'flex items-center justify-between'}>
				<div className={'flex items-center gap-4'}>
					<div className={'flex'}>
						<ImageWithFallback
							alt={''}
							width={56}
							height={56}
							src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(props.pool.chainID)}/${
								props.pool.tokenAddress
							}/logo-128.png`}
							className={'size-14'}
						/>
					</div>
					<div>
						<h2 className={'text-2xl font-bold'}>{props.pool.name}</h2>
						<p>{`pool: ${props.pool.poolName}`}</p>
					</div>
				</div>
				<button
					onClick={() =>
						copyToClipboard(`https://juiced.app/pools/${props.pool.stakingAddress}`, () => {
							toast.success('Pool link copied to clipboard.');
						})
					}>
					<IconLink className={'size-5 -mt-6 text-neutral-400 transition-colors hover:text-neutral-600'} />
				</button>
			</div>
			<div className={'grid grid-cols-1 gap-4 mlg:grid-cols-2'}>
				<section
					className={
						'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 bg-[#FEBC02] p-4'
					}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{'Incentives'}</span>
						<span
							suppressHydrationWarning
							className={'text-3xl'}>
							{`$${formatAmount(totalIncentivesValue, 2, 2)}`}
						</span>
						<span
							suppressHydrationWarning
							className={'text-xs font-normal'}>
							{incentiveListString}&nbsp;
						</span>
					</div>
					<div className={'grid grid-cols-2 gap-8'}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'TVL'}</span>
							<span
								suppressHydrationWarning
								className={'text-lg'}>
								{formatWithUnit(totalPoolSupply, 2, 2, {locales: ['en-US']})}
							</span>
						</div>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'Target LTV'}</span>
							<span
								suppressHydrationWarning
								className={'text-lg'}>
								{/* TODO: NOT DYNAMIC */}
								{'50%'}
							</span>
						</div>
					</div>
				</section>
				<section className={'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 p-4'}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{`Deposited, ${props.pool.tokenSymbol}`}</span>
						<span
							suppressHydrationWarning
							className={'text-3xl'}>
							<Counter
								value={depositedInToken.normalized}
								decimals={4}
							/>
						</span>
					</div>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span className={'text-xs'}>{'Claimable'}</span>
						<span className={'text-lg'}>
							{'$'}
							<Counter
								value={totalClaimableForUser}
								decimals={2}
							/>
						</span>
					</div>
				</section>
			</div>
			<Tabs
				pool={props.pool}
				poolData={poolData}
				rewardsData={rewardsData}
				onRefreshPoolData={refreshPoolData}
				onRefreshRewardsData={refreshRewardsData}
			/>
			<div className={'-my-4 text-xs text-neutral-900'}>{`Contract: ${props.pool.stakingAddress}`}</div>
		</div>
	);
}
