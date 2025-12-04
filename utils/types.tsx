import type {TAddress, TNormalizedBN} from '@builtbymom/web3/types';

export type TPoolListItem = {
	name: string;
	tokenSymbol: string;
	poolName: string;
	decimals: number;
	chainID: number;
	poolAddress: TAddress;
	quoteAddress: TAddress;
	collateralAddress: TAddress;
	vaultAddress: TAddress;
	tokenAddress: TAddress;
	stakingAddress: TAddress;
};

export type TPoolData = {
	stakingTotalSupply: TNormalizedBN;
	stakingBalanceOf: TNormalizedBN;
	stakingRewardTokens: TAddress[];
	tokenBalanceOf: TNormalizedBN;
	vaultPPS: TNormalizedBN;
};

export type TRewardData = {
	rewardTokenAddress: TAddress;
	rewardTokenSymbol: string;
	rewardTokenDecimals: number;
	rewardsPerWeek: number;
	valuePerWeek: number;
	rewardEarned: TNormalizedBN;
	isExpired: boolean;
	rewardData: {
		rewardsDistributor: TAddress;
		rewardsDuration: number;
		periodFinish: number;
		rewardRate: TNormalizedBN;
		lastUpdateTime: number;
		rewardPerTokenStored: TNormalizedBN;
	};
};

export type TPool = TPoolListItem &
	TPoolData & {
		rewardsData: TRewardData[];
		totalIncentivesValue: number;
		totalPoolSupply: number;
		apr: number;
		isFetched: boolean;
	};

export type TPoolUIProps = {
	totalIncentivesValue: number;
	incentiveListString: string;
	totalPoolSupply: number;
	depositedInToken: TNormalizedBN;
	totalClaimableForUser: number;
	poolData: TPoolData;
	rewardsData: TRewardData[];
	refreshPoolData: VoidFunction;
	refreshRewardsData: VoidFunction;
	shouldBeHidden: boolean;
	pool: TPoolListItem;
	apr: number;
};
