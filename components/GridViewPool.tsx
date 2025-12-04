import {toast} from 'react-hot-toast';
import {Tabs} from 'components/Tabs';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {copyToClipboard, formatAmount, formatWithUnit, toAddress} from '@builtbymom/web3/utils';
import {IconLink} from '@icons/IconLink';
import {toSafeChainID} from '@utils/helpers';
import {Counter} from '@common/Counter';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {ReactElement} from 'react';
import type {TPoolUIProps} from '@utils/types';

export function GridViewPool(props: TPoolUIProps): ReactElement {
	const {getToken} = useTokenList();
	const {
		totalIncentivesValue,
		incentiveListString,
		totalPoolSupply,
		depositedInToken,
		totalClaimableForUser,
		poolData,
		rewardsData,
		refreshPoolData,
		refreshRewardsData,
		pool,
		apr
	} = props;

	return (
		<div className={'flex flex-col gap-6 rounded-lg border-4 border-neutral-900 bg-beige p-4 md:px-9 md:py-8'}>
			<div className={'flex items-center justify-between'}>
				<div className={'flex items-center gap-4'}>
					<div className={'flex'}>
						<ImageWithFallback
							alt={''}
							width={56}
							height={56}
							src={
								getToken({
									address: toAddress(pool.collateralAddress),
									chainID: pool.chainID
								})?.logoURI || ''
							}
							altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(pool.chainID)}/${
								pool.collateralAddress
							}/logo-128.png`}
							className={'size-14'}
						/>
						<ImageWithFallback
							alt={''}
							width={56}
							height={56}
							src={
								getToken({
									address: toAddress(pool.quoteAddress),
									chainID: pool.chainID
								})?.logoURI || ''
							}
							altSrc={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(pool.chainID)}/${
								pool.quoteAddress
							}/logo-128.png`}
							className={'-ml-8 size-14'}
						/>
					</div>
					<div>
						<h2 className={'text-2xl font-bold'}>{pool.poolName}</h2>
						<p>{`deposit: ${pool.name}`}</p>
					</div>
				</div>
				<button
					onClick={() =>
						copyToClipboard(`https://juiced.app/pools/${pool.stakingAddress}`, () => {
							toast.success('Pool link copied to clipboard.');
						})
					}>
					<IconLink className={'-mt-6 size-5 text-neutral-400 transition-colors hover:text-neutral-600'} />
				</button>
			</div>
			<div className={'grid grid-cols-1 gap-4 mlg:grid-cols-2'}>
				<section
					className={
						'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 bg-[#FEBC02] p-4'
					}>
					<div className={'flex flex-col gap-2 font-bold'}>
						{props.shouldBeHidden ? (
							<>
								<span
									suppressHydrationWarning
									className={'col-span-7'}>
									{`Expired`}
								</span>
								<span
									suppressHydrationWarning
									className={'text-xs font-normal'}>
									{'This pool is expired and yields no more'}
								</span>
							</>
						) : (
							<>
								<span>{'Incentives'}</span>
								<span
									suppressHydrationWarning
									className={'text-3xl'}>
									{`$${formatAmount(totalIncentivesValue, 2, 2)}`}
								</span>
								<span
									suppressHydrationWarning
									className={'text-xs font-normal'}>
									{incentiveListString}&nbsp;
								</span>
							</>
						)}
					</div>
					<div className={'grid grid-cols-2 gap-8'}>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'TVL'}</span>
							<span
								suppressHydrationWarning
								className={'text-lg'}>
								{formatWithUnit(totalPoolSupply, 2, 2, {locales: ['en-US']})}
							</span>
						</div>
						<div className={'flex flex-col gap-2 font-bold'}>
							<span className={'text-xs'}>{'APR'}</span>
							<span
								suppressHydrationWarning
								className={'text-lg'}>
								{formatWithUnit(apr, 2, 2, {locales: ['en-US']})}
								{'%'}
							</span>
						</div>
					</div>
				</section>
				<section className={'flex flex-col justify-between gap-6 rounded-lg border-2 border-neutral-900 p-4'}>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span>{`Your deposit, ${pool.tokenSymbol}`}</span>
						<span
							suppressHydrationWarning
							className={'text-3xl'}>
							<Counter
								value={depositedInToken.normalized}
								decimals={4}
							/>
						</span>
					</div>
					<div className={'flex flex-col gap-2 font-bold'}>
						<span className={'text-xs'}>{'Claimable'}</span>
						<span className={'text-lg'}>
							{'$'}
							<Counter
								value={totalClaimableForUser}
								decimals={2}
							/>
						</span>
					</div>
				</section>
			</div>
			<Tabs
				pool={pool}
				poolData={poolData}
				rewardsData={rewardsData}
				onRefreshPoolData={refreshPoolData}
				onRefreshRewardsData={refreshRewardsData}
			/>
			<div className={'mb-0 text-xxs text-neutral-900 md:-my-4 md:text-xs'}>
				{`Contract: ${pool.stakingAddress}`}
			</div>
		</div>
	);
}
