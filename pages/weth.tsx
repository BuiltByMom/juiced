import {type ReactElement, useCallback, useState} from 'react';
import {useBalance, useReadContract} from 'wagmi';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {
	assert,
	assertAddress,
	cl,
	isZeroAddress,
	toAddress,
	toBigInt,
	toNormalizedBN,
	zeroNormalizedBN
} from '@builtbymom/web3/utils';
import {defaultTxStatus, handleTx} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {onInput} from '@utils/helpers';
import {Counter} from '@common/Counter';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TNormalizedBN} from '@builtbymom/web3/types';
import type {TTxResponse, TWriteTransaction} from '@builtbymom/web3/utils/wagmi';

const abi = [
	{
		constant: true,
		inputs: [],
		name: 'name',
		outputs: [{name: '', type: 'string'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{
		constant: false,
		inputs: [
			{name: 'guy', type: 'address'},
			{name: 'wad', type: 'uint256'}
		],
		name: 'approve',
		outputs: [{name: '', type: 'bool'}],
		payable: false,
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		constant: true,
		inputs: [],
		name: 'totalSupply',
		outputs: [{name: '', type: 'uint256'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{
		constant: false,
		inputs: [
			{name: 'src', type: 'address'},
			{name: 'dst', type: 'address'},
			{name: 'wad', type: 'uint256'}
		],
		name: 'transferFrom',
		outputs: [{name: '', type: 'bool'}],
		payable: false,
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		constant: false,
		inputs: [{name: 'wad', type: 'uint256'}],
		name: 'withdraw',
		outputs: [],
		payable: false,
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		constant: true,
		inputs: [],
		name: 'decimals',
		outputs: [{name: '', type: 'uint8'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{
		constant: true,
		inputs: [{name: '', type: 'address'}],
		name: 'balanceOf',
		outputs: [{name: '', type: 'uint256'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{
		constant: true,
		inputs: [],
		name: 'symbol',
		outputs: [{name: '', type: 'string'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{
		constant: false,
		inputs: [
			{name: 'dst', type: 'address'},
			{name: 'wad', type: 'uint256'}
		],
		name: 'transfer',
		outputs: [{name: '', type: 'bool'}],
		payable: false,
		stateMutability: 'nonpayable',
		type: 'function'
	},
	{
		constant: false,
		inputs: [],
		name: 'deposit',
		outputs: [],
		payable: true,
		stateMutability: 'payable',
		type: 'function'
	},
	{
		constant: true,
		inputs: [
			{name: '', type: 'address'},
			{name: '', type: 'address'}
		],
		name: 'allowance',
		outputs: [{name: '', type: 'uint256'}],
		payable: false,
		stateMutability: 'view',
		type: 'function'
	},
	{payable: true, stateMutability: 'payable', type: 'fallback'},
	{
		anonymous: false,
		inputs: [
			{indexed: true, name: 'src', type: 'address'},
			{indexed: true, name: 'guy', type: 'address'},
			{indexed: false, name: 'wad', type: 'uint256'}
		],
		name: 'Approval',
		type: 'event'
	},
	{
		anonymous: false,
		inputs: [
			{indexed: true, name: 'src', type: 'address'},
			{indexed: true, name: 'dst', type: 'address'},
			{indexed: false, name: 'wad', type: 'uint256'}
		],
		name: 'Transfer',
		type: 'event'
	},
	{
		anonymous: false,
		inputs: [
			{indexed: true, name: 'dst', type: 'address'},
			{indexed: false, name: 'wad', type: 'uint256'}
		],
		name: 'Deposit',
		type: 'event'
	},
	{
		anonymous: false,
		inputs: [
			{indexed: true, name: 'src', type: 'address'},
			{indexed: false, name: 'wad', type: 'uint256'}
		],
		name: 'Withdrawal',
		type: 'event'
	}
] as const;

const WETH = toAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2');

async function depositETH(
	props: TWriteTransaction & {
		amount: bigint;
	}
): Promise<TTxResponse> {
	assert(props.connector, 'No connector');
	assertAddress(props.contractAddress, 'contractAddress');
	assert(props.amount > 0n, 'Amount is 0');

	return await handleTx(props, {
		address: WETH,
		abi: abi,
		functionName: 'deposit',
		value: props.amount
	});
}

export default function DepositTab(): ReactElement {
	const {address, provider, chainID} = useWeb3();
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);
	const [depositStatus, set_depositStatus] = useState(defaultTxStatus);

	const {data: balanceOfWETH, refetch: refreshWETH} = useReadContract({
		abi: abi,
		chainId: chainID,
		address: WETH,
		functionName: 'balanceOf',
		args: [toAddress(address)],
		query: {
			enabled: !isZeroAddress(address),
			select(data) {
				return toNormalizedBN(toBigInt(data), 18);
			}
		}
	});

	const {data: balanceOfEth, refetch: refreshETH} = useBalance({
		chainId: chainID,
		address: address,
		query: {
			enabled: !isZeroAddress(address)
		}
	});

	const onWrapEth = useCallback(async (): Promise<void> => {
		const result = await depositETH({
			connector: provider,
			chainID: chainID,
			amount: toBigInt(amount?.raw),
			contractAddress: toAddress(process.env.ZAP_ADDRESS),
			statusHandler: set_depositStatus
		});
		if (result.isSuccessful) {
			set_amount(undefined);
			refreshWETH();
			refreshETH();
		}
	}, [provider, amount?.raw, chainID, refreshWETH, refreshETH]);

	return (
		<div className={'mx-auto grid w-full max-w-6xl grid-cols-1 gap-10'}>
			<div className={'flex flex-col gap-6 rounded-lg border-4 border-neutral-900 bg-beige px-9 py-8'}>
				<div className={'flex items-center justify-between'}>
					<div className={'flex items-center gap-4'}>
						<div className={'flex'}>
							<ImageWithFallback
								alt={''}
								width={56}
								height={56}
								src={`${process.env.SMOL_ASSETS_URL}/token/1/${WETH}/logo-128.png`}
								className={'size-14'}
							/>
						</div>
						<div>
							<h2 className={'text-2xl font-bold'}>{'ETH -> wETH'}</h2>
							<p>{'Wrap your ETH and enjoy DeFi'}</p>
						</div>
					</div>
				</div>

				<div className={'grid grid-cols-1 gap-4 mlg:grid-cols-2'}>
					<section
						className={
							'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 bg-[#FEBC02] p-4'
						}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span>{'ETH available'}</span>
							<span
								suppressHydrationWarning
								className={'text-3xl'}>
								<Counter
									value={toNormalizedBN(toBigInt(balanceOfEth?.value), 18).normalized || 0}
									decimals={6}
								/>
							</span>
						</div>
					</section>
					<section
						className={'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 p-4'}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span>{'wETH available'}</span>
							<span
								suppressHydrationWarning
								className={'text-3xl'}>
								<Counter
									value={balanceOfWETH?.normalized || 0}
									decimals={6}
								/>
							</span>
						</div>
					</section>
				</div>

				<div className={cl('relative border-2 rounded-lg border-neutral-900 overflow-hidden bg-orange -mt-2')}>
					<div className={'p-6'}>
						<div className={'flex flex-col gap-2 md:flex-row'}>
							<div
								className={cl(
									'h-10 w-full overflow-x-scroll rounded-lg outline-none scrollbar-none',
									'border-2 border-neutral-900 bg-beige relative px-2',
									'flex flex-row justify-between items-center gap-4'
								)}>
								<input
									className={cl(
										'w-full h-full bg-transparent',
										'h-10 w-full overflow-x-scroll py-4 outline-none scrollbar-none'
									)}
									placeholder={'0.00'}
									type={'number'}
									min={0}
									autoComplete={'off'}
									value={amount === undefined ? '' : amount.normalized}
									onChange={e =>
										set_amount(onInput(e, 18, toNormalizedBN(balanceOfEth?.value || 0, 18)))
									}
								/>
								<button
									onClick={() =>
										set_amount(
											toNormalizedBN(toBigInt(balanceOfEth?.value), 18) || zeroNormalizedBN
										)
									}
									className={'text-xs font-bold'}>
									{'Max'}
								</button>
							</div>

							<button
								onClick={onWrapEth}
								className={cl(
									'h-10 w-full md:w-28 rounded-lg border-2 border-neutral-900 text-center',
									'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
									'focus:ring-transparent focus:!border-neutral-900 relative',
									'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
								)}>
								<div
									className={cl(
										'absolute inset-0 flex items-center justify-center transition-opacity',
										depositStatus.pending ? 'opacity-100' : 'opacity-0'
									)}>
									<IconSpinner className={'text-neutral-0'} />
								</div>
								<p className={depositStatus.pending ? 'opacity-0' : 'opacity-100'}>{'Wrap ETH'}</p>
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
