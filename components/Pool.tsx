import {type ReactElement, useMemo, useState} from 'react';
import {toast} from 'react-hot-toast';
import Link from 'next/link';
import {Tabs} from 'components/Tabs';
import {erc20ABI, readContracts} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {
	cl,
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
import type {TPool, TPoolData, TPoolListItem, TRewardData} from '@utils/types';

type TPoolUIProps = {
	totalIncentivesValue: number;
	incentiveListString: string;
	totalPoolSupply: number;
	depositedInToken: TNormalizedBN;
	totalClaimableForUser: number;
	poolData: TPoolData;
	rewardsData: TRewardData[];
	refreshPoolData: VoidFunction;
	refreshRewardsData: VoidFunction;
	pool: TPoolListItem;
	apr: number;
};
function GridViewPool(props: TPoolUIProps): ReactElement {
	const {getToken} = useTokenList();
	const {
		totalIncentivesValue,
		incentiveListString,
		totalPoolSupply,
		depositedInToken,
		totalClaimableForUser,
		poolData,
		rewardsData,
		refreshPoolData,
		refreshRewardsData,
		pool,
		apr
	} = props;

	return (
		<div className={'flex flex-col gap-6 rounded-lg border-4 border-neutral-900 bg-beige p-4 md:px-9 md:py-8'}>
			<div className={'flex items-center justify-between'}>
				<div className={'flex items-center gap-4'}>
					<div className={'flex'}>
						<ImageWithFallback
							alt={''}
							width={56}
							height={56}
							src={
								getToken({
									address: toAddress(pool.collateralAddress),
									chainID: pool.chainID
								})?.logoURI || ''
							}
							altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(pool.chainID)}/${
								pool.collateralAddress
							}/logo-128.png`}
							className={'size-14'}
						/>
						<ImageWithFallback
							alt={''}
							width={56}
							height={56}
							src={
								getToken({
									address: toAddress(pool.quoteAddress),
									chainID: pool.chainID
								})?.logoURI || ''
							}
							altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(pool.chainID)}/${
								pool.quoteAddress
							}/logo-128.png`}
							className={'-ml-8 size-14'}
						/>
					</div>
					<div>
						<h2 className={'text-2xl font-bold'}>{pool.poolName}</h2>
						<p>{`deposit: ${pool.name}`}</p>
					</div>
				</div>
				<button
					onClick={() =>
						copyToClipboard(`https://juiced.app/pools/${pool.stakingAddress}`, () => {
							toast.success('Pool link copied to clipboard.');
						})
					}>
					<IconLink className={'-mt-6 size-5 text-neutral-400 transition-colors hover:text-neutral-600'} />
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
							<span className={'text-xs'}>{'APR'}</span>
							<span
								suppressHydrationWarning
								className={'text-lg'}>
								{formatWithUnit(apr, 2, 2, {locales: ['en-US']})}
								{'%'}
							</span>
						</div>
					</div>
				</section>
				<section className={'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 p-4'}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{`Your deposit, ${pool.tokenSymbol}`}</span>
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
				pool={pool}
				poolData={poolData}
				rewardsData={rewardsData}
				onRefreshPoolData={refreshPoolData}
				onRefreshRewardsData={refreshRewardsData}
			/>
			<div className={'mb-0 text-xxs text-neutral-900 md:-my-4 md:text-xs'}>
				{`Contract: ${pool.stakingAddress}`}
			</div>
		</div>
	);
}

function ListViewPool(props: TPoolUIProps): ReactElement {
	const {getToken} = useTokenList();
	const {totalIncentivesValue, incentiveListString, totalPoolSupply, depositedInToken, totalClaimableForUser, apr} =
		props;

	return (
		<>
			<div
				className={cl(
					'hidden md:flex flex-col gap-2 rounded-lg border-2 border-neutral-900 bg-beige p-4',
					'md:flex-row md:h-[116px]'
				)}>
				<section className={'flex w-4/12 items-center justify-between'}>
					<div className={'flex items-center gap-4'}>
						<div className={'flex'}>
							<ImageWithFallback
								alt={''}
								width={56}
								height={56}
								src={
									getToken({
										address: toAddress(props.pool.collateralAddress),
										chainID: props.pool.chainID
									})?.logoURI || ''
								}
								altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(props.pool.chainID)}/${
									props.pool.collateralAddress
								}/logo-128.png`}
								className={'size-14'}
							/>
							<ImageWithFallback
								alt={''}
								width={56}
								height={56}
								src={
									getToken({
										address: toAddress(props.pool.quoteAddress),
										chainID: props.pool.chainID
									})?.logoURI || ''
								}
								altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(props.pool.chainID)}/${
									props.pool.quoteAddress
								}/logo-128.png`}
								className={'-ml-8 size-14'}
							/>
						</div>
						<div>
							<h2 className={'text-lg font-bold'}>{props.pool.poolName}</h2>
							<p className={'text-xs text-neutral-900/80'}>{`Deposit: ${props.pool.name}`}</p>
						</div>
					</div>
				</section>

				<section
					className={cl(
						'grid grid-cols-2 gap-2 rounded-lg border-2 border-neutral-900 bg-yellow p-4',
						'w-4/12'
					)}>
					<div className={'col-span-2 grid grid-cols-7 justify-between gap-2 font-bold'}>
						<span
							suppressHydrationWarning
							className={'col-span-3'}>
							{`$${formatAmount(totalIncentivesValue, 2, 2)}`}
						</span>
						<span
							suppressHydrationWarning
							className={'col-span-2'}>
							{formatWithUnit(totalPoolSupply, 2, 2, {locales: ['en-US']})}
						</span>
						<span
							suppressHydrationWarning
							className={'col-span-2'}>
							{formatWithUnit(apr, 2, 2, {locales: ['en-US']})}
							{'%'}
						</span>
					</div>
					<span
						suppressHydrationWarning
						className={'col-span-2 text-xs font-normal text-neutral-700'}>
						{incentiveListString}&nbsp;
					</span>
				</section>

				<section
					className={cl(
						'grid rounded-lg grid-cols-5 justify-between gap-2 font-bold border-2 border-neutral-900 bg-beige p-4',
						'w-4/12'
					)}>
					<span
						suppressHydrationWarning
						className={'col-span-3 flex flex-col gap-2'}>
						<Counter
							value={depositedInToken.normalized}
							decimals={4}
						/>
						<span className={'text-xs font-normal text-neutral-500'}>{` ${props.pool.tokenSymbol}`}</span>
					</span>

					<span
						suppressHydrationWarning
						className={'col-span-2'}>
						{'$'}
						<Counter
							value={totalClaimableForUser}
							decimals={2}
						/>
					</span>
				</section>

				<Link href={`/pools/${props.pool.stakingAddress}`}>
					<button
						className={cl(
							'col-span-1 h-full aspect-square',
							'rounded-lg border-2 border-neutral-900 text-center',
							'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
							'focus:ring-transparent focus:!border-neutral-900 relative',
							'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
						)}>
						{'Open'}
					</button>
				</Link>
			</div>
			<div className={'md:hidden'}>
				<GridViewPool {...props} />
			</div>
		</>
	);
}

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
			await readContracts({
				allowFailure: true,
				contracts: [
					{
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'totalSupply'
					},
					{
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'balanceOf',
						args: [toAddress(address)]
					},
					{
						abi: erc20ABI,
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
					...[0n, 1n, 2n].map(i => ({
						abi: YVAULT_STAKING_ABI,
						chainId: pool.chainID,
						address: pool.stakingAddress,
						functionName: 'rewardTokens',
						args: [i]
					}))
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

		if (isPoolDataLoading) {
			return;
		}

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
								chainId: pool.chainID,
								address: rewardToken,
								functionName: 'symbol'
							},
							{
								abi: erc20ABI,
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
		for (let i = 0; i < rewardTokensData.length; i += 4) {
			const rewardTokenAddress = poolData.stakingRewardTokens[i / 4];
			const rewardTokenSymbol = decodeAsString(rewardTokensData[i]);
			const rewardTokenDecimals = decodeAsNumber(rewardTokensData[i + 1]);
			const rewardEarned = toNormalizedBN(decodeAsBigInt(rewardTokensData[i + 2]), rewardTokenDecimals);
			const rewardData = rewardTokensData[i + 3].result as [string, bigint, bigint, bigint, bigint, bigint];
			const rewardsDistributor = toAddress(rewardData[0]);
			const rewardsDuration = toBigInt(rewardData[1]);
			const periodFinish = toBigInt(rewardData[2]);
			const rewardRate = toNormalizedBN(toBigInt(rewardData[3]), rewardTokenDecimals);
			const lastUpdateTime = toBigInt(rewardData[4]);
			const rewardPerTokenStored = toNormalizedBN(toBigInt(rewardData[5]), rewardTokenDecimals);
			const rewardsPerWeek = rewardRate.normalized * Number(rewardsDuration);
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
				}
			});
		}

		set_rewardsData(rewardsDataChunks);

		let totalIncentivesValue = 0;
		for (const reward of rewardsDataChunks) {
			const tokenPrice = prices?.[reward.rewardTokenAddress] || 0;
			totalIncentivesValue += reward.rewardsPerWeek * toNormalizedBN(tokenPrice, 6).normalized;
		}

		const tokenPrice = prices?.[pool.tokenAddress] || 0;
		const totalPoolSupply = poolData.stakingTotalSupply.normalized * toNormalizedBN(tokenPrice, 6).normalized;

		const apr = totalIncentivesValue && totalPoolSupply ? ((totalIncentivesValue / 7) * 365) / totalPoolSupply : 0;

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
	 ** Compute the total value of the incentives for the pool as a simple
	 ** number that can be displayed to the user.
	 *************************************************************************/
	const totalIncentivesValue = useMemo((): number => {
		let sum = 0;
		for (const reward of rewardsData) {
			const tokenPrice = prices?.[reward.rewardTokenAddress] || 0;
			sum += reward.rewardsPerWeek * toNormalizedBN(tokenPrice, 6).normalized;
		}
		return sum;
	}, [prices, rewardsData]);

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
	 ** If no totalIncentivesValue and totalPoolSupply, we return 0.
	 *************************************************************************/
	const apr = useMemo(
		() =>
			totalIncentivesValue && totalPoolSupply ? (((totalIncentivesValue / 7) * 365) / totalPoolSupply) * 100 : 0,
		[totalIncentivesValue, totalPoolSupply]
	);

	/**************************************************************************
	 ** UI
	 *************************************************************************/

	if (!rewardsData.length) {
		return null;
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
			pool={pool}
			apr={apr}
		/>
	);
}
