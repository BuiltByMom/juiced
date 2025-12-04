import Link from 'next/link';
import {GridViewPool} from 'components/GridViewPool';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {cl, formatAmount, formatWithUnit, toAddress} from '@builtbymom/web3/utils';
import {toSafeChainID} from '@utils/helpers';
import {Counter} from '@common/Counter';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {ReactElement} from 'react';
import type {TPoolUIProps} from '@utils/types';

export function ListViewPool(props: TPoolUIProps): ReactElement {
	const {getToken} = useTokenList();
	const {totalIncentivesValue, incentiveListString, totalPoolSupply, depositedInToken, totalClaimableForUser, apr} =
		props;

	return (
		<>
			<div
				className={cl(
					'hidden md:flex flex-col gap-2 rounded-lg border-2 border-neutral-900 bg-beige p-4',
					'md:flex-row md:h-[116px]'
				)}>
				<section className={'flex w-4/12 items-center justify-between'}>
					<div className={'flex items-center gap-4'}>
						<div className={'flex'}>
							<ImageWithFallback
								alt={''}
								width={56}
								height={56}
								src={
									getToken({
										address: toAddress(props.pool.collateralAddress),
										chainID: props.pool.chainID
									})?.logoURI || ''
								}
								altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(props.pool.chainID)}/${
									props.pool.collateralAddress
								}/logo-128.png`}
								className={'size-14'}
							/>
							<ImageWithFallback
								alt={''}
								width={56}
								height={56}
								src={
									getToken({
										address: toAddress(props.pool.quoteAddress),
										chainID: props.pool.chainID
									})?.logoURI || ''
								}
								altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(props.pool.chainID)}/${
									props.pool.quoteAddress
								}/logo-128.png`}
								className={'-ml-8 size-14'}
							/>
						</div>
						<div>
							<h2 className={'text-lg font-bold'}>{props.pool.poolName}</h2>
							<p className={'text-xs text-neutral-900/80'}>{`Deposit: ${props.pool.name}`}</p>
						</div>
					</div>
				</section>

				<section
					className={cl(
						'grid grid-cols-2 gap-2 rounded-lg border-2 border-neutral-900 bg-yellow p-4',
						'w-4/12'
					)}>
					<div className={'col-span-2 grid grid-cols-7 justify-between gap-2 font-bold'}>
						{props.shouldBeHidden ? (
							<span
								suppressHydrationWarning
								className={'col-span-7'}>
								{`Expired`}
							</span>
						) : (
							<>
								<span
									suppressHydrationWarning
									className={'col-span-3'}>
									{`$${formatAmount(totalIncentivesValue, 2, 2)}`}
								</span>
								<span
									suppressHydrationWarning
									className={'col-span-2'}>
									{formatWithUnit(totalPoolSupply, 2, 2, {locales: ['en-US']})}
								</span>
								<span
									suppressHydrationWarning
									className={'col-span-2'}>
									{formatWithUnit(apr, 2, 2, {locales: ['en-US']})}
									{'%'}
								</span>
							</>
						)}
					</div>
					{props.shouldBeHidden ? (
						<span
							suppressHydrationWarning
							className={'col-span-2 text-xs font-normal text-neutral-700/60'}>
							{'This pool is expired and yields no more'}
						</span>
					) : (
						<span
							suppressHydrationWarning
							className={'col-span-2 text-xs font-normal text-neutral-700'}>
							{incentiveListString}&nbsp;
						</span>
					)}
				</section>

				<section
					className={cl(
						'grid rounded-lg grid-cols-5 justify-between gap-2 font-bold border-2 border-neutral-900 bg-beige p-4',
						'w-4/12'
					)}>
					<span
						suppressHydrationWarning
						className={'col-span-3 flex flex-col gap-2'}>
						<Counter
							value={depositedInToken.normalized}
							decimals={4}
						/>
						<span className={'text-xs font-normal text-neutral-500'}>{` ${props.pool.tokenSymbol}`}</span>
					</span>

					<span
						suppressHydrationWarning
						className={'col-span-2'}>
						{'$'}
						<Counter
							value={totalClaimableForUser}
							decimals={2}
						/>
					</span>
				</section>

				<Link href={`/pools/${props.pool.stakingAddress}`}>
					<button
						className={cl(
							'col-span-1 h-full aspect-square',
							'rounded-lg border-2 border-neutral-900 text-center',
							'bg-blue hover:bg-blueHover transition-colors font-bold text-sm md:text-base',
							'focus:ring-transparent focus:!border-neutral-900 relative',
							'disabled:bg-neutral-300 disabled:cursor-not-allowed disabled:text-neutral-400'
						)}>
						{'Open'}
					</button>
				</Link>
			</div>
			<div className={'md:hidden'}>
				<GridViewPool {...props} />
			</div>
		</>
	);
}
