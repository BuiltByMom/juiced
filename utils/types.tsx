import type {TAddress, TNormalizedBN} from '@builtbymom/web3/types';

export type TPoolListItem = {
	name: string;
	tokenSymbol: string;
	rewardSymbol: string;
	decimals: number;
	chainID: number;
	vaultAddress: TAddress;
	tokenAddress: TAddress;
	stakingAddress: TAddress;
	rewardAddress: TAddress;
	autoCompoundingAddress: TAddress;
};

export type TPriceData = {
	underlyingToken: TNormalizedBN;
	vaultToken: TNormalizedBN;
	rewardToken: TNormalizedBN;
};

export type TVaultData = TPoolListItem & {
	onChainData:
		| {
				totalVaultSupply: TNormalizedBN;
				vaultBalanceOf: TNormalizedBN;
				tokenBalanceOf: TNormalizedBN;
				totalStakingSupply: TNormalizedBN;
				stakingBalanceOf: TNormalizedBN;
				rewardEarned: TNormalizedBN;
				vaultPricePerShare: TNormalizedBN;
				autoCompoundingVaultPricePerShare: TNormalizedBN;

				autoCoumpoundingVaultSupply: TNormalizedBN;
				autoCoumpoundingVaultBalance: TNormalizedBN;
				weeklyStakingRewards: number;
		  }
		| undefined;
	prices: TPriceData | undefined;
	autoCompoundingAPR: number;
};
