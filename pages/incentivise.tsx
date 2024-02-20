import React, {useMemo, useState} from 'react';
import useWallet from '@builtbymom/web3/contexts/useWallet';
import {cl} from '@builtbymom/web3/utils';
import {onInput} from '@utils/helpers';
import {POOLS_LIST} from '@utils/pools';

import type {ReactElement} from 'react';
import type {Address} from 'viem';
import type {TNormalizedBN} from '@builtbymom/web3/types';

export default function Home(): ReactElement {
	const {balances, getBalance} = useWallet();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<Address | undefined>(undefined);
	const [amount, set_amount] = useState<TNormalizedBN | undefined>(undefined);

	const tokensWithBalance = useMemo(
		() =>
			Object.values(balances[1] || []).filter(({address, chainID}) => {
				return getBalance({address, chainID}).raw > 0n;
			}),
		[balances, getBalance]
	);

	const token = useMemo(
		() => selectedTokenAddress && tokensWithBalance?.find(token => token.address === selectedTokenAddress),
		[selectedTokenAddress, tokensWithBalance]
	);

	return (
		<div className={'mx-auto w-full max-w-6xl rounded-lg border-4 border-neutral-900 bg-beige'}>
			<div className={'flex flex-col gap-4 p-10'}>
				<h1 className={'font-monument text-xl'}>{'Incentives'}</h1>
				<p className={'text-lg'}>
					{
						'Pick a pool, select your token, input the weekly amount and then kick back and relax, your pool is now juiced. Slurp!'
					}
				</p>
				<section>
					<form
						id={'incentive-form'}
						className={'flex flex-col gap-4'}>
						<div className={'grid grid-cols-1 gap-4 lg:grid-cols-3'}>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'pool'}>
									{'Select pool'}
								</label>
								<select
									name={'pool'}
									className={
										'h-10 rounded-lg border-r-8 border-transparent bg-beige p-2 outline outline-neutral-700 focus:outline'
									}>
									{POOLS_LIST.map(pool => (
										<option
											key={pool.name}
											value={pool.tokenAddress}>
											{pool.name}
										</option>
									))}
								</select>
							</div>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'token'}>
									{'Select token to incentivize'}
								</label>
								<select
									name={'token'}
									onChange={e => set_selectedTokenAddress(e.target.value as Address)}
									className={
										'h-10 rounded-lg border-r-8 border-transparent bg-beige p-2 outline outline-neutral-700 focus:outline'
									}
									defaultValue={tokensWithBalance?.[0]?.address}>
									{/* TODO: remove it */}
									{tokensWithBalance?.length === 0 && (
										<option
											value={''}
											disabled
											selected>
											{'No tokens in your wallet'}
										</option>
									)}
									{tokensWithBalance?.map(token => (
										<option
											key={token.address}
											value={token.address}>
											{token.symbol}
										</option>
									))}
								</select>
							</div>
							<div className={'flex flex-col gap-1'}>
								<label
									className={'font-bold'}
									htmlFor={'amount'}>
									{'Amount'}
								</label>
								<input
									className={
										'font-number h-10 w-full overflow-x-scroll rounded-lg bg-beige p-2 font-bold outline outline-neutral-700 scrollbar-none focus:outline'
									}
									placeholder={'0.00'}
									type={'number'}
									min={0}
									autoComplete={'off'}
									value={amount === undefined ? '' : amount.normalized}
									onChange={e => {
										set_amount(onInput(e, token?.decimals || 18, token?.balance));
									}}
								/>
							</div>
						</div>
						<p className={'text-xs font-bold'}>
							{'Add rewards to the epoch starting on Thursday 23rd. They will last for a week.'}
						</p>
						<button
							className={cl(
								'h-10 w-full md:w-28 rounded-lg border-2 border-neutral-900 text-center',
								'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base'
							)}>
							{'Submit'}
						</button>
					</form>
				</section>
			</div>
		</div>
	);
}
