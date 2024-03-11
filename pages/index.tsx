import React from 'react';
import Link from 'next/link';
import {LottieAnimation} from 'components/LottieAnimation';
import {cl} from '@builtbymom/web3/utils';

import earnLottie from '../public/animations/earn.json';
import heroLottie from '../public/animations/hero.json';
import poolsLottie from '../public/animations/pools.json';
import tvlLottie from '../public/animations/tvl.json';

import type {ReactElement} from 'react';

function Home(): ReactElement {
	return (
		<div className={'flex flex-col justify-between'}>
			<main className={'mx-auto grid w-full max-w-6xl gap-8'}>
				<div className={'rounded-lg border-4 border-neutral-900 bg-beige'}>
					<div className={'py-6'}>
						<h1 className={'text-center font-monument text-3xl font-bold md:text-7xl'}>
							{'JUICE YOUR YIELDS!'}
						</h1>
					</div>
					<div className={'h-[397px] overflow-hidden border-y-4 border-neutral-800'}>
						<LottieAnimation
							animationData={heroLottie}
							className={'bg-blue'}
						/>
					</div>
					<div className={'flex flex-col gap-4 px-4 py-6 md:px-8'}>
						<h2 className={'font-monument text-lg font-bold md:text-2xl'}>
							{'Providing liquidity has never been sweeter!'}
						</h2>
						<p className={'w-full text-base leading-8 md:w-4/5 md:text-lg md:leading-8'}>
							{'Juiced is built on DeFi markets that have been '}
							<em>{'juiced'}</em> {'with extra token rewards to attract depositors.'}
						</p>

						<div className={'mt-4 flex flex-col gap-2 md:flex-row'}>
							<Link
								href={'https://juiced.yearn.fi'}
								target={'_blank'}
								rel={'noopener noreferrer'}>
								<button
									className={cl(
										'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
										'bg-blue hover:bg-blueHover transition-colors',
										'cursor-alias'
									)}>
									<b className={'text-nowrap'}>{'Go to Vaults'}</b>
								</button>
							</Link>
							<Link href={'/incentivize'}>
								<button
									className={cl(
										'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
										'bg-orange hover:bg-orangeHover transition-colors'
									)}>
									<b className={'text-nowrap'}>{'Incentivize'}</b>
								</button>
							</Link>
							<Link href={'/pools'}>
								<button
									className={cl(
										'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
										'bg-yellow hover:bg-yellowHover transition-colors'
									)}>
									<b className={'text-nowrap'}>{'Go to Pools'}</b>
								</button>
							</Link>
						</div>
					</div>
				</div>

				<div
					className={
						'flex flex-col overflow-hidden rounded-lg border-4 border-neutral-900 bg-beige md:flex-row'
					}>
					<div
						className={'flex size-full flex-col justify-between gap-4 px-4 py-6 md:w-1/2 md:gap-8 md:p-10'}>
						<div className={'flex flex-col gap-4 md:gap-8'}>
							<h1 className={'font-monument text-3xl font-bold md:text-6xl'}>{'Earn'}</h1>
							<p className={'text-base leading-8 md:text-lg md:leading-8'}>
								{
									'The simplest way to start earning juiced yields. Vaults deposit into a diversified portfolio of Juiced Pools, giving you a more ‘set and forget’ earning experience. '
								}
							</p>
						</div>
						<Link
							href={'https://juiced.yearn.fi'}
							target={'_blank'}
							rel={'noopener noreferrer'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
									'bg-blue hover:bg-blueHover transition-colors',
									'cursor-alias'
								)}>
								<b className={'text-nowrap'}>{'Go to Vaults'}</b>
							</button>
						</Link>
					</div>
					<div className={'pointer-events-none w-full md:w-1/2'}>
						<LottieAnimation
							animationData={earnLottie}
							className={'h-[224px] bg-blue md:h-[444px]'}
						/>
					</div>
				</div>

				<div
					className={
						'flex flex-col overflow-hidden rounded-lg border-4 border-neutral-900 bg-beige md:flex-row'
					}>
					<div className={'pointer-events-none w-full md:w-1/2'}>
						<LottieAnimation
							animationData={tvlLottie}
							className={'h-[224px] bg-[#D898FC] md:h-[444px]'}
						/>
					</div>
					<div
						className={'flex size-full flex-col justify-between gap-4 px-4 py-6 md:w-1/2 md:gap-8 md:p-10'}>
						<div className={'flex flex-col gap-4 md:gap-8'}>
							<h1 className={'font-monument text-3xl font-bold md:text-6xl'}>{'Attract TVL'}</h1>
							<p className={'text-base leading-8 md:text-lg md:leading-8'}>
								{
									'Want to attract liquidity? Juice a pool by adding token incentives. Hey, we’ll even match your incentives with extra AJNA. ^_^'
								}
							</p>
						</div>
						<Link href={'/incentivize'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
									'bg-orange hover:bg-orangeHover transition-colors'
								)}>
								<b className={'text-nowrap'}>{'Incentivize'}</b>
							</button>
						</Link>
					</div>
				</div>

				<div
					className={
						'flex flex-col overflow-hidden rounded-lg border-4 border-neutral-900 bg-beige md:flex-row'
					}>
					<div
						className={'flex size-full flex-col justify-between gap-4 px-4 py-6 md:w-1/2 md:gap-8 md:p-10'}>
						<div className={'flex flex-col gap-4 md:gap-8'}>
							<h1 className={'font-monument text-3xl font-bold md:text-6xl'}>{'Pools'}</h1>
							<p className={'text-base leading-8 md:text-lg md:leading-8'}>
								{
									'Feeling degen? Deposit directly into a Pool which has been juiced with token incentives to give depositors boosted yields.'
								}
							</p>
						</div>
						<Link href={'/pools'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
									'bg-yellow hover:bg-yellowHover transition-colors',
									'cursor-alias'
								)}>
								<b className={'text-nowrap'}>{'Go to Pools'}</b>
							</button>
						</Link>
					</div>
					<div className={'pointer-events-none w-full md:w-1/2'}>
						<LottieAnimation
							animationData={poolsLottie}
							className={'h-[224px] bg-yellow md:h-[444px]'}
						/>
					</div>
				</div>
			</main>
			<footer className={'p-6 text-center md:p-10'}>
				<p>{'Built by MOM'}</p>
			</footer>
		</div>
	);
}

export default function Wrapper(): ReactElement {
	return <Home />;
}
