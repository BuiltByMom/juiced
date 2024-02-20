import type {TAddress, TNormalizedBN} from '@builtbymom/web3/types';

export type TPoolListItem = {
	name: string;
	tokenSymbol: string;
	decimals: number;
	chainID: number;
	vaultAddress: TAddress;
	tokenAddress: TAddress;
	stakingAddress: TAddress;
};

export type TPoolData = {
	stakingTotalSupply: TNormalizedBN;
	stakingBalanceOf: TNormalizedBN;
	stakingRewardTokens: TAddress[];
	vaultPPS: TNormalizedBN;
};

export type TRewardData = {
	rewardTokenAddress: TAddress;
	rewardTokenSymbol: string;
	rewardTokenDecimals: number;
	rewardsPerWeek: number;
	rewardEarned: TNormalizedBN;
	rewardData: {
		rewardsDistributor: TAddress;
		rewardsDuration: bigint;
		periodFinish: bigint;
		rewardRate: TNormalizedBN;
		lastUpdateTime: bigint;
		rewardPerTokenStored: TNormalizedBN;
	};
};
