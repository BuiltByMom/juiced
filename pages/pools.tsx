import {type ReactElement, useMemo, useState} from 'react';
import {SearchBar} from 'components/SearchBar';
import {useFetchPrices} from 'hooks/useFetchPrices';
import {erc20ABI, readContracts} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {
	cl,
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
import {useIntervalEffect} from '@react-hookz/web';
import {YVAULT_STAKING_ABI} from '@utils/abi/yVaultStaking.abi';
import {YVAULT_V3_ABI} from '@utils/abi/yVaultV3.abi';
import {POOLS_LIST} from '@utils/pools';
import {Counter} from '@common/Counter';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TQuery} from 'components/SearchBar';
import type {TNormalizedBN, TPrices} from '@builtbymom/web3/types';
import type {TPoolData, TPoolListItem, TRewardData} from '@utils/types';

export function Tabs(): ReactElement {
	const [selectedTab, set_selectedTab] = useState<number>(0);

	return (
		<div className={cl('relative border-2 rounded-2xl border-neutral-900 overflow-hidden bg-orange')}>
			<div className={'grid grid-cols-3'}>
				<button
					onClick={() => set_selectedTab(0)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-tl-none rounded-bl-none rounded-tr-none border-b-2 border-r-2 rounded-2xl py-2',
						selectedTab === 0 ? 'bg-orange border-transparent' : 'bg-beige border-neutral-900',
						selectedTab === 1 ? '' : 'rounded-br-none'
					)}>
					<b className={'text-lg text-neutral-900'}>{'Deposit'}</b>
				</button>
				<button
					onClick={() => set_selectedTab(1)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-tl-none rounded-tr-none border-b-2 rounded-2xl py-2',
						selectedTab === 0 ? 'border-l-2 rounded-br-none' : 'border-r-2 rounded-bl-none',
						selectedTab === 1 ? 'bg-orange border-transparent' : 'bg-beige border-neutral-900'
					)}>
					<b className={'text-lg text-neutral-900'}>{'Withdraw'}</b>
				</button>
				<button
					onClick={() => set_selectedTab(2)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-br-none rounded-tl-none rounded-tr-none border-b-2 border-l-2 py-2 rounded-2xl',
						selectedTab === 1 ? '' : 'rounded-bl-none',
						selectedTab === 2 ? 'bg-orange border-transparent' : 'bg-beige border-neutral-900'
					)}>
					<b className={'text-lg text-neutral-900'}>{'Claim'}</b>
				</button>
			</div>

			<div className={'p-4'}>
				{selectedTab === 0 ? <h1>{'Deposit'}</h1> : null}
				{selectedTab === 1 ? <h1>{'Withdraw'}</h1> : null}
				{selectedTab === 2 ? <h1>{'Claim'}</h1> : null}
			</div>
		</div>
	);
}

function PoolItem(props: {prices: TPrices; pool: TPoolListItem}): ReactElement {
	const {address} = useWeb3();
	const [poolData, set_poolData] = useState<TPoolData>({
		stakingTotalSupply: zeroNormalizedBN,
		stakingBalanceOf: zeroNormalizedBN,
		vaultPPS: zeroNormalizedBN,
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
	// eslint-disable-next-line unused-imports/no-unused-vars, @typescript-eslint/no-unused-vars
	const refreshPoolData = useAsyncTrigger(async () => {
		const [_stakingTotalSupply, _stakingBalanceOf, _vaultPPS, ..._stakingRewardTokens] = await readContracts({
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
		console.log(_stakingTotalSupply, _stakingBalanceOf, _stakingRewardTokens);
		const stakingTotalSupply = toNormalizedBN(decodeAsBigInt(_stakingTotalSupply), props.pool.decimals);
		const stakingBalanceOf = toNormalizedBN(decodeAsBigInt(_stakingBalanceOf), props.pool.decimals);
		const vaultPPS = toNormalizedBN(decodeAsBigInt(_vaultPPS), props.pool.decimals);
		const stakingRewardTokens = _stakingRewardTokens
			.map(rewardToken => decodeAsAddress(rewardToken))
			.filter(e => !isZeroAddress(e));

		set_poolData({
			stakingTotalSupply,
			stakingBalanceOf,
			stakingRewardTokens,
			vaultPPS
		});
	}, [address, props.pool.chainID, props.pool.decimals, props.pool.stakingAddress, props.pool.vaultAddress]);

	/**************************************************************************
	 ** Once we have the poolData, we can now grab the rewardsData. In order to
	 ** do this, we need to fetch a bunch of element for each reward token.
	 **
	 ** Thanks to `nonce`, this effect will be triggered every 7 seconds.
	 *************************************************************************/
	// eslint-disable-next-line unused-imports/no-unused-vars, @typescript-eslint/no-unused-vars
	const refreshRewardsData = useAsyncTrigger(async () => {
		console.log('refresh');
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

			rewardsDataChunks.push({
				rewardTokenAddress: poolData.stakingRewardTokens[i / 4],
				rewardTokenSymbol: rewardTokenSymbol,
				rewardTokenDecimals: rewardTokenDecimals,
				rewardEarned: rewardEarned,
				rewardsPerWeek: rewardsPerWeek,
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
	}, [address, poolData.stakingRewardTokens, props.pool.chainID, props.pool.decimals, props.pool.stakingAddress]);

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
		return rewardsData
			.map(
				reward =>
					`${formatWithUnit(reward.rewardsPerWeek, 0, 2, {
						locales: ['en-US']
					})} ${reward.rewardTokenSymbol}`
			)
			.join(' + ');
	}, [rewardsData]);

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

	// TODO: Unused function, but should be used after an onchain Action (deposit, withdraw, claim) to update the UI
	// refreshRewardsData
	// refreshPoolData

	/**************************************************************************
	 ** UI
	 *************************************************************************/
	return (
		<div className={'flex flex-col gap-8 rounded-lg border-4 border-neutral-900 bg-beige px-9 py-8'}>
			<div className={'flex items-center gap-4'}>
				<div className={'flex'}>
					<ImageWithFallback
						alt={'Temp'}
						width={48}
						height={48}
						src={`${process.env.SMOL_ASSETS_URL}/token/${props.pool.chainID}/${props.pool.tokenAddress}/logo-128.png`}
						className={'size-8'}
					/>
				</div>
				<h2 className={'text-2xl font-bold'}>{props.pool.name}</h2>
			</div>
			<div className={'grid grid-cols-2 gap-4 '}>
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
							{incentiveListString}
						</span>
					</div>
					<div className={'grid grid-cols-2 gap-8'}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'TVL'}</span>
							<span
								suppressHydrationWarning
								className={'text-2xl'}>
								{/* TODO: ADD PRICE TO GET TVL */}
								{formatWithUnit(poolData.stakingTotalSupply.normalized || 0, 2, 2, {
									locales: ['en-US']
								})}
							</span>
						</div>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'Target LTV'}</span>
							<span
								suppressHydrationWarning
								className={'text-2xl'}>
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
						<span className={'text-xl'}>
							{'$'}
							<Counter
								value={totalClaimableForUser}
								decimals={2}
							/>
						</span>
					</div>
				</section>
			</div>
			<Tabs />
		</div>
	);
}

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
			<div className={'mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 md:grid-cols-2'}>
				{poolList.map(pool => (
					<PoolItem
						key={pool.stakingAddress}
						prices={prices}
						pool={pool}
					/>
				))}
			</div>
		</div>
	);
}
