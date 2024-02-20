import {type ReactElement, useEffect, useState} from 'react';
import {erc20ABI, useContractReads} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {
	cl,
	decodeAsBigInt,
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
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TPoolListItem, TVaultData} from '@utils/types';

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

function PoolItem(props: {pool: TPoolListItem}): ReactElement {
	console.log('pool', props.pool);
	const {address} = useWeb3();

	const [onChainPool, set_onChainVault] = useState<TVaultData['onChainData']>(undefined);
	const [nonce, set_nonce] = useState<number>(0);

	useIntervalEffect(() => set_nonce(nonce + 1), 3500);

	// const earnedCall = props.pool.rewardAddresses.map(rewardAddress => ({
	// 	abi: YVAULT_STAKING_ABI,
	// 	chainId: props.pool.chainID,
	// 	address: props.pool.stakingAddress,
	// 	functionName: 'earned',
	// 	args: [toAddress(address), toAddress(rewardAddress)]
	// }));

	// const rewardDataCall = props.pool.rewardAddresses.map(rewardAddress => ({
	// 	abi: YVAULT_STAKING_ABI,
	// 	chainId: props.pool.chainID,
	// 	address: props.pool.stakingAddress,
	// 	functionName: 'rewardData',
	// 	args: [toAddress(rewardAddress)]
	// }));

	console.log('Earned', earnedCall, rewardDataCall);

	const {data: onChainData, refetch: _onRefreshVaultData} = useContractReads({
		watch: true,
		enabled: nonce % 2 === 0,
		contracts: [
			//Primary vault info
			{
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.vaultAddress,
				functionName: 'totalSupply'
			},
			{
				//TODO: CAN BE SKIPPED AND USED BY USEWALLET
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.vaultAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			//Underlying token info
			{
				//TODO: CAN BE SKIPPED AND USED BY USEWALLET
				abi: erc20ABI,
				chainId: props.pool.chainID,
				address: props.pool.tokenAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			//Staking Accumulator Vault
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

			//Autocoumpounding Accumulator vault
			{
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.autoCompoundingAddress,
				functionName: 'totalSupply'
			},
			{
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.autoCompoundingAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			// Price per share
			{
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.vaultAddress,
				functionName: 'pricePerShare'
			},
			{
				abi: YVAULT_V3_ABI,
				chainId: props.pool.chainID,
				address: props.pool.autoCompoundingAddress,
				functionName: 'pricePerShare'
			}
		]
	});

	console.log('Hello', onChainData);

	useEffect(() => {
		if (!onChainData) {
			return;
		}

		const rewardRate = toNormalizedBN(toBigInt(onChainData?.[6]?.result?.[3]), 18);
		const rewardDuration = toBigInt(onChainData?.[6]?.result?.[1]);
		const rewardsPerWeek = rewardRate.normalized * Number(rewardDuration);
		const rewardContractTotalSupply = toNormalizedBN(decodeAsBigInt(onChainData[3]), props.pool.decimals);
		const vaultPricePerShare = toNormalizedBN(toBigInt(onChainData?.[9]?.result), props.pool.decimals);
		const autoCompoundingVaultPricePerShare = toNormalizedBN(
			toBigInt(onChainData?.[10]?.result),
			props.pool.decimals
		);

		console.log({vaultPricePerShare, autoCompoundingVaultPricePerShare});

		set_onChainVault({
			totalVaultSupply: toNormalizedBN(decodeAsBigInt(onChainData[0]), props.pool.decimals),
			vaultBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[1]), props.pool.decimals),
			tokenBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[2]), props.pool.decimals),
			totalStakingSupply: rewardContractTotalSupply,
			stakingBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[4]), props.pool.decimals),
			rewardEarned: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[5]), 18),
			autoCoumpoundingVaultSupply: toNormalizedBN(decodeAsBigInt(onChainData[7]), props.pool.decimals),
			autoCoumpoundingVaultBalance: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[8]), props.pool.decimals),
			weeklyStakingRewards: rewardsPerWeek,
			vaultPricePerShare,
			autoCompoundingVaultPricePerShare
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [address, onChainData, props.pool.rewardAddresses, props.pool.vaultAddress, props.pool.decimals]);

	return (
		<div className={'flex flex-col gap-8 rounded-lg border-4 border-neutral-900 bg-beige px-9 py-8'}>
			<header className={'flex items-center gap-4'}>
				<div className={'flex'}>
					<ImageWithFallback
						alt={'Temp'}
						width={48}
						height={48}
						src={`${process.env.SMOL_ASSETS_URL}/token/1/0x9a96ec9B57Fb64FbC60B423d1f4da7691Bd35079/logo-128.png`}
						className={'size-8'}
					/>
					<ImageWithFallback
						alt={'Temp'}
						width={48}
						height={48}
						src={`${process.env.SMOL_ASSETS_URL}/token/1/0x6B175474E89094C44Da98b954EedeAC495271d0F/logo-128.png`}
						className={'ml-[-24px] size-8'}
					/>
				</div>
				<h2 className={'text-2xl font-bold'}>{'vAMMV2-wstETH/WETH'}</h2>
			</header>
			<div className={'grid grid-cols-2 gap-4 '}>
				<section
					className={
						'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 bg-[#FEBC02] p-4'
					}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{'Incentives'}</span>
						<span className={'text-3xl'}>{'$298,571.64'}</span>
						<span className={'text-xs font-normal'}>{'300k AJNA + 150k WETH'}</span>
					</div>
					<div className={'flex gap-8'}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'TVL'}</span>
							<span className={'text-2xl'}>{'$420k'}</span>
						</div>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'Target LTV'}</span>
							<span className={'text-2xl'}>{'50%'}</span>
						</div>
					</div>
				</section>
				<section className={'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 p-4'}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{'Deposited, WETH'}</span>
						<span className={'text-3xl'}>{'$1,571.64'}</span>
					</div>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span className={'text-xs'}>{'Claimable'}</span>
						<span className={'text-xl'}>{'$1,571.64'}</span>
					</div>
				</section>
			</div>
			<Tabs />
		</div>
	);
}

export default function Pools(): ReactElement {
	return (
		<div className={'mx-auto grid w-full max-w-6xl grid-cols-2 gap-10'}>
			{POOLS_LIST.map(pool => (
				<PoolItem
					key={pool.name}
					pool={pool}
				/>
			))}
		</div>
	);
}
