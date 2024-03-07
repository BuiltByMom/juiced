import React, {useMemo, useState} from 'react';
import {erc20Abi, parseAbiItem} from 'viem';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {useAsyncTrigger} from '@builtbymom/web3/hooks/useAsyncTrigger';
import {formatAmount, isZeroAddress, toAddress, toBigInt, toNormalizedBN, truncateHex} from '@builtbymom/web3/utils';
import {getClient, retrieveConfig} from '@builtbymom/web3/utils/wagmi';
import {IconSpinner} from '@icons/IconSpinner';
import {INCENTIVE_ABI} from '@utils/abi/incentiveMatcher.abi';
import {toSafeChainID} from '@utils/helpers';
import {POOLS_LIST} from '@utils/pools';
import {readContracts} from '@wagmi/core';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {ReactElement} from 'react';
import type {TAddress, TDict, TNormalizedBN} from '@builtbymom/web3/types';

type TPendingIncentives = {
	pool: TAddress;
	token: TAddress;
	amount: TNormalizedBN;
	chainID: number;
	symbol: string;
};
function PendingIncentives(): ReactElement {
	const {chainID} = useWeb3();
	const [startFrom, set_startFrom] = useState(19_278_231n);
	const [pendingIncentives, set_pendingIncentives] = useState<TPendingIncentives[]>([]);
	const [isFetchingHistory, set_isFetchingHistory] = useState(false);
	const {getToken} = useTokenList();

	/**************************************************************************
	 ** We first need to grab all the past incentives events from the contract.
	 ** This will allow us to know, for a given timeframe, which tokens were
	 ** incentived for which pool.
	 ** Once we have this, we can check if a pending incentive exists.
	 *************************************************************************/
	const filterIncentivizeEvents = useAsyncTrigger(async (): Promise<void> => {
		set_isFetchingHistory(true);
		const chainIDToUse = toSafeChainID(chainID);
		const publicClient = getClient(chainIDToUse);
		const rangeLimit = toBigInt(1_000_000);
		const deploymentBlockNumber = toBigInt(19_278_231);
		const currentBlockNumber = await publicClient.getBlockNumber();
		const incentives: TDict<TAddress[]> = {};
		const incentiveArr: string[] = [];
		let lastBlockChecked = startFrom;

		// Grab the events
		for (let i = deploymentBlockNumber; i < currentBlockNumber; i += rangeLimit) {
			const logs = await publicClient.getLogs({
				address: toAddress(process.env.INCENTIVE_CONTRACT),
				event: parseAbiItem('event NewIncentive(address indexed pool, address indexed reward, uint256 amount)'),
				fromBlock: i,
				toBlock: i + rangeLimit
			});

			type TArgs = {args: {pool: TAddress; reward: TAddress}; blockNumber: bigint}[];
			for (const log of logs as unknown as TArgs) {
				if (log.args.pool) {
					if (!incentives[log.args.pool]) {
						incentives[log.args.pool] = [];
					}
					if (log.args.reward && !isZeroAddress(log.args.reward)) {
						if (!incentives[log.args.pool].includes(log.args.reward)) {
							incentives[log.args.pool].push(log.args.reward);
							incentiveArr.push(`${log.args.pool}_${log.args.reward}`);
						}
					}
				}
				lastBlockChecked = log.blockNumber;
			}
		}

		if (incentiveArr.length === 0) {
			set_pendingIncentives([]);
			set_startFrom(lastBlockChecked);
			set_isFetchingHistory(false);
			return;
		}

		//Grab the current status
		const data = await readContracts(retrieveConfig(), {
			contracts: [
				...incentiveArr
					.map(aggre => {
						const [pool, reward] = aggre.split('_');
						return {
							abi: INCENTIVE_ABI,
							chainId: chainID,
							functionName: 'incentives',
							address: toAddress(process.env.INCENTIVE_CONTRACT),
							args: [toAddress(pool), reward]
						};
					})
					.flat()
			]
		});

		//Built the incentive object
		const _pendingIncentives: TPendingIncentives[] = [];
		for (let index = 0; index < incentiveArr.length; index++) {
			const [pool, reward] = incentiveArr[index].split('_');
			if (data[index].status === 'success') {
				const amount = toBigInt((data[index].result as unknown as bigint) || 0n);
				if (amount > 0n) {
					const incentiveToken = getToken({address: toAddress(reward), chainID: 1});
					if (!incentiveToken) {
						const [tokenSymbol, tokenDecimals] = await readContracts(retrieveConfig(), {
							contracts: [
								{
									abi: erc20Abi,
									chainId: chainID,
									functionName: 'symbol',
									address: toAddress(reward)
								},
								{
									abi: erc20Abi,
									chainId: chainID,
									functionName: 'decimals',
									address: toAddress(reward)
								}
							]
						});
						if (tokenSymbol.status === 'success' && tokenDecimals.status === 'success') {
							_pendingIncentives.push({
								pool: toAddress(pool),
								token: toAddress(reward),
								amount: toNormalizedBN(amount, tokenDecimals.result as number),
								symbol: tokenSymbol.result as string,
								chainID: chainIDToUse
							});
						}
						continue;
					}
					_pendingIncentives.push({
						pool: toAddress(pool),
						token: toAddress(reward),
						amount: toNormalizedBN(amount, incentiveToken?.decimals),
						symbol: incentiveToken.symbol,
						chainID: chainIDToUse
					});
				}
			}
		}

		set_pendingIncentives(_pendingIncentives);
		set_startFrom(lastBlockChecked);
		set_isFetchingHistory(false);
	}, [chainID, getToken, startFrom]);

	const sortedIncentives = useMemo(() => {
		return pendingIncentives.sort((a, b) => {
			//Group them by a.pool
			if (a.pool < b.pool) {
				return -1;
			}
			if (a.pool > b.pool) {
				return 1;
			}
			//Then sort by the amount
			if (a.amount.raw < b.amount.raw) {
				return -1;
			}
			if (a.amount.raw > b.amount.raw) {
				return 1;
			}
			return 0;
		});
	}, [pendingIncentives]);

	return (
		<div className={'relative mx-auto w-full max-w-6xl rounded-lg border-4 border-neutral-900 bg-beige'}>
			<div className={'flex flex-col gap-4 px-4 py-6 md:p-10'}>
				<h2 className={'font-monument text-xl font-bold'}>{'Pending Incentives'}</h2>
				<p className={'text-sm'}>
					{'Here you can see the pending incentives that will be added to the pools on the next epoch.'}
				</p>
				<button
					id={'trigger-filterIncentivizeEvents'}
					onClick={filterIncentivizeEvents}
					className={'pointer-events-none hidden'}
				/>
				<div className={'mt-0 flex flex-col gap-4 md:mt-4'}>
					<div className={'flex flex-col gap-4 divide-y divide-neutral-900/20 md:gap-6 md:divide-none'}>
						{sortedIncentives.map((incentive, index) => {
							const currentPool = POOLS_LIST.find(
								pool => toAddress(pool.vaultAddress) === incentive.pool
							);
							return (
								<div
									key={index}
									className={'grid grid-cols-12 gap-0 pt-4 md:gap-4 md:pt-0'}>
									<div className={'col-span-12 hidden items-center gap-4 md:col-span-4 md:flex'}>
										<div className={'flex'}>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={
													getToken({
														address: toAddress(currentPool?.collateralAddress),
														chainID: currentPool?.chainID || 1
													})?.logoURI || ''
												}
												altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(
													currentPool?.chainID || 1
												)}/${currentPool?.collateralAddress}/logo-128.png`}
												className={'size-8'}
											/>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={
													getToken({
														address: toAddress(currentPool?.quoteAddress),
														chainID: currentPool?.chainID || 1
													})?.logoURI || ''
												}
												altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(
													1
												)}/${toAddress(currentPool?.quoteAddress)}/logo-128.png`}
												className={'-ml-5 size-8'}
											/>
										</div>
										<div>
											<b>{currentPool?.poolName}</b>
											<p className={'-mt-1 text-sm text-neutral-700'}>
												{truncateHex(toAddress(currentPool?.poolAddress), 6)}
											</p>
										</div>
									</div>
									<div className={'col-span-12 hidden items-center gap-4 md:col-span-4 md:flex'}>
										<div className={'flex'}>
											<ImageWithFallback
												alt={''}
												width={36}
												height={36}
												src={
													getToken({
														address: toAddress(incentive?.token),
														chainID: incentive?.chainID || 1
													})?.logoURI || ''
												}
												altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(1)}/${
													incentive.token
												}/logo-128.png`}
												className={'size-8'}
											/>
										</div>
										<div>
											<b>{incentive.symbol || ''}</b>
											<p className={'-mt-1 text-sm text-neutral-700'}>
												{truncateHex(toAddress(incentive.token), 6)}
											</p>
										</div>
									</div>
									<div
										className={
											'col-span-12 flex items-center justify-start gap-2 md:col-span-4 md:hidden md:justify-end'
										}>
										<p className={'text-xs'}>{'Pool: '}</p>
										<b className={'text-right font-bold'}>{currentPool?.poolName}</b>
									</div>
									<div
										className={
											'col-span-12 flex items-center justify-start gap-2 md:col-span-4 md:justify-end md:gap-4'
										}>
										<p className={'block text-xs md:hidden'}>{'Amount: '}</p>
										<b className={'text-right font-bold'}>
											{`${formatAmount(incentive.amount.normalized, 6, 6)} ${
												incentive.symbol || ''
											}`}
										</b>
									</div>
								</div>
							);
						})}
						<div
							className={`flex min-h-52 justify-center ${
								sortedIncentives.length > 0 ? 'hidden' : isFetchingHistory ? '' : 'hidden'
							}`}>
							<div className={'flex flex-col items-center gap-2 pt-20 text-center'}>
								<p className={'w-2/3 text-sm text-neutral-700'}>
									{
										'We’ve dispatched someone into the incentives cave to fetch the pending incentives list for you anon. The journey is treacherous but he’ll be back soon, please be patient.'
									}
								</p>
								<IconSpinner />
							</div>
						</div>
						<div
							className={`flex min-h-52 justify-center ${
								sortedIncentives.length > 0 ? 'hidden' : isFetchingHistory ? 'hidden' : ''
							}`}>
							<div className={'flex flex-col items-center gap-2 pt-20 text-center'}>
								<p className={'w-2/3 text-sm text-neutral-700'}>
									{
										'Looks like there’s no incentives pending right now. Guess no one wants to throw money at you anon. Sad times.'
									}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export {PendingIncentives};
