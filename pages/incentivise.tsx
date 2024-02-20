import React, {useEffect, useMemo, useState} from 'react';
import {SearchBar} from 'components/SearchBar';
import {VaultBasicDeposit} from 'components/VaultBasicDeposit';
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
import {VAULT_LIST} from '@utils/pools';

import type {TQuery} from 'components/SearchBar';
import type {ReactElement} from 'react';
import type {TVaultData, TVaultListItem} from '@utils/types';

function Item(props: {vault: TVaultListItem}): ReactElement {
	const {address} = useWeb3();
	const [onChainVault, set_onChainVault] = useState<TVaultData['onChainData']>(undefined);
	const [nonce, set_nonce] = useState<number>(0);

	useIntervalEffect(() => set_nonce(nonce + 1), 3500);

	// Number of reward tokens (1 time)
	// Data for this reward token + rewardPerToken (every 7 sec)
	const {data: onChainData, refetch: onRefreshVaultData} = useContractReads({
		watch: true,
		enabled: nonce % 2 === 0,
		contracts: [
			//Primary vault info
			{
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.vaultAddress,
				functionName: 'totalSupply'
			},
			{
				//TODO: CAN BE SKIPPED AND USED BY USEWALLET
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.vaultAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			//Underlying token info
			{
				//TODO: CAN BE SKIPPED AND USED BY USEWALLET
				abi: erc20ABI,
				chainId: props.vault.chainID,
				address: props.vault.tokenAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			//Staking Accumulator Vault
			{
				abi: YVAULT_STAKING_ABI,
				chainId: props.vault.chainID,
				address: props.vault.stakingAddress,
				functionName: 'totalSupply'
			},
			{
				abi: YVAULT_STAKING_ABI,
				chainId: props.vault.chainID,
				address: props.vault.stakingAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			{
				abi: YVAULT_STAKING_ABI,
				chainId: props.vault.chainID,
				address: props.vault.stakingAddress,
				functionName: 'earned',
				args: [toAddress(address), toAddress(props.vault.rewardAddress)]
			},
			{
				abi: YVAULT_STAKING_ABI,
				chainId: props.vault.chainID,
				address: props.vault.stakingAddress,
				functionName: 'rewardData',
				args: [toAddress(props.vault.rewardAddress)]
			},
			//Autocoumpounding Accumulator vault
			{
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.autoCompoundingAddress,
				functionName: 'totalSupply'
			},
			{
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.autoCompoundingAddress,
				functionName: 'balanceOf',
				args: [toAddress(address)]
			},
			// Price per share
			{
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.vaultAddress,
				functionName: 'pricePerShare'
			},
			{
				abi: YVAULT_V3_ABI,
				chainId: props.vault.chainID,
				address: props.vault.autoCompoundingAddress,
				functionName: 'pricePerShare'
			}
		]
	});

	useEffect(() => {
		if (!onChainData) {
			return;
		}

		const rewardRate = toNormalizedBN(toBigInt(onChainData?.[6]?.result?.[3]), 18);
		const rewardDuration = toBigInt(onChainData?.[6]?.result?.[1]);
		const rewardsPerWeek = rewardRate.normalized * Number(rewardDuration);
		const rewardContractTotalSupply = toNormalizedBN(decodeAsBigInt(onChainData[3]), props.vault.decimals);
		const vaultPricePerShare = toNormalizedBN(toBigInt(onChainData?.[9]?.result), props.vault.decimals);
		const autoCompoundingVaultPricePerShare = toNormalizedBN(
			toBigInt(onChainData?.[10]?.result),
			props.vault.decimals
		);

		set_onChainVault({
			totalVaultSupply: toNormalizedBN(decodeAsBigInt(onChainData[0]), props.vault.decimals),
			vaultBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[1]), props.vault.decimals),
			tokenBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[2]), props.vault.decimals),
			totalStakingSupply: rewardContractTotalSupply,
			stakingBalanceOf: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[4]), props.vault.decimals),
			rewardEarned: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[5]), 18),
			autoCoumpoundingVaultSupply: toNormalizedBN(decodeAsBigInt(onChainData[7]), props.vault.decimals),
			autoCoumpoundingVaultBalance: isZeroAddress(address)
				? zeroNormalizedBN
				: toNormalizedBN(decodeAsBigInt(onChainData[8]), props.vault.decimals),
			weeklyStakingRewards: rewardsPerWeek,
			vaultPricePerShare,
			autoCompoundingVaultPricePerShare
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [address, onChainData, props.vault.rewardAddress, props.vault.vaultAddress, props.vault.decimals]);

	const pricesForVault = useMemo(() => {
		return undefined;
	}, []);

	return (
		<div className={'mb-16'}>
			<div
				className={cl(
					'rounded-lg border-4 border-neutral-900 bg-beige',
					'grid gap-x-0 md:gap-x-6 w-full h-full'
				)}>
				<VaultBasicDeposit
					vault={{
						...props.vault,
						prices: pricesForVault,
						onChainData: onChainVault,
						autoCompoundingAPR: 0
					}}
					onRefreshVaultData={onRefreshVaultData}
				/>
			</div>
		</div>
	);
}

export default function Home(): ReactElement {
	const [queryArguments, set_queryArguments] = useState<TQuery>({});

	const poolList = useMemo((): TVaultListItem[] => {
		if (!queryArguments.initialized) {
			return [];
		}
		if (queryArguments.search) {
			return VAULT_LIST.filter(vault => vault.name.toLocaleLowerCase().includes(queryArguments.search as string));
		}
		if (queryArguments.filter === 'incentive') {
			console.log('TODO: Sort by incentive');
			return VAULT_LIST;
		}
		return VAULT_LIST;
	}, [queryArguments]);

	return (
		<div>
			<SearchBar
				queryArguments={queryArguments}
				onChange={set_queryArguments}
			/>
			<section className={'mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 md:grid-cols-2'}>
				{poolList.map(vault => (
					<Item
						key={vault.name}
						vault={vault}
					/>
				))}
			</section>
		</div>
	);
}
