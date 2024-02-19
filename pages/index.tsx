import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {cl} from '@builtbymom/web3/utils';

import type {ReactElement} from 'react';

function Home(): ReactElement {
	return (
		<section className={'mx-auto grid w-full max-w-6xl'}>
			<div className={'rounded-lg border-4 border-neutral-900 bg-[#F1EBD9]'}>
				<div className={'py-6'}>
					<h1 className={'text-center font-monument text-3xl font-bold md:text-7xl'}>
						{'JUICE YOUR YIELDS!'}
					</h1>
				</div>
				<div className={'border-y-4 border-neutral-800'}>
					<Image
						alt={'Juice'}
						className={'w-full'}
						src={'/hero.png'}
						width={1200}
						height={400}
					/>
				</div>
				<div className={'px-4 py-6 md:px-8'}>
					<div className={'pl-0 md:pl-2'}>
						<h2 className={'font-monument text-lg font-bold md:text-2xl'}>
							{'Attracting liquidity has never been sweeter...'}
						</h2>
						<p className={'w-full text-base md:w-4/5 md:text-lg'}>
							{
								'Built on top of Ajna’s permissionless lending markets, Juiced lets anyone add incentives and attract liqudity for any ERC20 or NFT market.'
							}
						</p>
					</div>
					<div className={'mt-4 flex flex-col gap-2 md:flex-row'}>
						<Link href={'/pools'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-4 border-neutral-900 text-center',
									'bg-yellow hover:bg-yellowHover transition-colors'
								)}>
								<b className={'text-nowrap'}>{'Go to pools'}</b>
							</button>
						</Link>
						<Link href={'/incentivise'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-4 border-neutral-900 text-center',
									'bg-orange hover:bg-orangeHover transition-colors'
								)}>
								<b className={'text-nowrap'}>{'Incentivise'}</b>
							</button>
						</Link>
						<Link
							href={'https://juiced.yearn.fi'}
							target={'_blank'}
							rel={'noopener noreferrer'}>
							<button
								className={cl(
									'h-12 w-full md:w-[200px] rounded-lg border-4 border-neutral-900 text-center',
									'bg-blue hover:bg-blueHover transition-colors',
									'cursor-alias'
								)}>
								<b className={'text-nowrap'}>{'Go to Vaults'}</b>
							</button>
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}

export default function Wrapper(): ReactElement {
	return <Home />;
}
