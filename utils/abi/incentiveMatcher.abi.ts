export const INCENTIVE_ABI = [
	{
		inputs: [
			{internalType: 'address', name: '_owner', type: 'address'},
			{internalType: 'address', name: '_matchingToken', type: 'address'}
		],
		stateMutability: 'nonpayable',
		type: 'constructor'
	},
	{
		anonymous: false,
		inputs: [
			{indexed: true, internalType: 'address', name: 'pool', type: 'address'},
			{indexed: true, internalType: 'address', name: 'reward', type: 'address'},
			{indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256'}
		],
		name: 'NewIncentive',
		type: 'event'
	},
	{
		anonymous: false,
		inputs: [
			{indexed: true, internalType: 'address', name: 'pool', type: 'address'},
			{indexed: true, internalType: 'address', name: 'vault', type: 'address'}
		],
		name: 'NewMatchedIncentive',
		type: 'event'
	},
	{stateMutability: 'payable', type: 'fallback'},
	{
		inputs: [
			{internalType: 'address', name: '_pool', type: 'address'},
			{internalType: 'address', name: '_token', type: 'address'},
			{internalType: 'uint256', name: '_amount', type: 'uint256'}
		],
		name: 'addIncentive',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		inputs: [
			{internalType: 'address', name: '', type: 'address'},
			{internalType: 'address', name: '', type: 'address'}
		],
		name: 'incentives',
		outputs: [{internalType: 'uint256', name: '', type: 'uint256'}],
		stateMutability: 'view',
		type: 'function'
	},
	{
		inputs: [
			{internalType: 'address', name: '_pool', type: 'address'},
			{internalType: 'address', name: '_token', type: 'address'},
			{internalType: 'uint256', name: '_matchingAmount', type: 'uint256'}
		],
		name: 'matchAndSend',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		inputs: [],
		name: 'matchingToken',
		outputs: [{internalType: 'contract ERC20', name: '', type: 'address'}],
		stateMutability: 'view',
		type: 'function'
	},
	{
		inputs: [],
		name: 'owner',
		outputs: [{internalType: 'address', name: '', type: 'address'}],
		stateMutability: 'view',
		type: 'function'
	},
	{
		inputs: [
			{internalType: 'address', name: '_pool', type: 'address'},
			{internalType: 'address', name: '_stakingContract', type: 'address'}
		],
		name: 'setStakingContractForPool',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		inputs: [{internalType: 'address', name: '', type: 'address'}],
		name: 'stakingContracts',
		outputs: [{internalType: 'address', name: '', type: 'address'}],
		stateMutability: 'view',
		type: 'function'
	},
	{
		inputs: [
			{internalType: 'address[]', name: '_tokens', type: 'address[]'},
			{internalType: 'uint256[]', name: '_amounts', type: 'uint256[]'}
		],
		name: 'sweep',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{stateMutability: 'payable', type: 'receive'}
] as const;
