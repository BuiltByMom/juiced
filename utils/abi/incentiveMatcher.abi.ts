export const INCENTIVE_ABI = [
	{
		type: 'function',
		name: 'addIncentive',
		inputs: [
			{
				name: '_pool',
				type: 'address',
				internalType: 'address'
			},
			{
				name: '_token',
				type: 'address',
				internalType: 'address'
			},
			{
				name: '_amount',
				type: 'uint256',
				internalType: 'uint256'
			}
		],
		outputs: [],
		stateMutability: 'nonpayable'
	},
	{
		type: 'function',
		name: 'incentives',
		inputs: [
			{
				name: 'pool',
				type: 'address',
				internalType: 'address'
			},
			{
				name: 'token',
				type: 'address',
				internalType: 'address'
			}
		],
		outputs: [
			{
				name: '',
				type: 'uint256',
				internalType: 'uint256'
			}
		],
		stateMutability: 'nonpayable'
	},
	{
		type: 'function',
		name: 'matchAndSend',
		inputs: [
			{
				name: '_pool',
				type: 'address',
				internalType: 'address'
			},
			{
				name: '_token',
				type: 'address',
				internalType: 'address'
			},
			{
				name: '_matchingAmount',
				type: 'uint256',
				internalType: 'uint256'
			}
		],
		outputs: [],
		stateMutability: 'nonpayable'
	},
	{
		type: 'function',
		name: 'matchingToken',
		inputs: [],
		outputs: [
			{
				name: '',
				type: 'address',
				internalType: 'address'
			}
		],
		stateMutability: 'nonpayable'
	},
	{
		type: 'function',
		name: 'owner',
		inputs: [],
		outputs: [
			{
				name: '',
				type: 'address',
				internalType: 'address'
			}
		],
		stateMutability: 'nonpayable'
	},
	{
		type: 'function',
		name: 'setStakingContractForPool',
		inputs: [
			{
				name: '_pool',
				type: 'address',
				internalType: 'address'
			},
			{
				name: '_stakingContract',
				type: 'address',
				internalType: 'address'
			}
		],
		outputs: [],
		stateMutability: 'nonpayable'
	}
];
