import {type ReactElement, useMemo} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {Pool} from 'components/Pool';
import {useFetchPrices} from 'hooks/useFetchPrices';
import {cl, toAddress} from '@builtbymom/web3/utils';
import {POOLS_LIST} from '@utils/pools';

import type {TPoolListItem} from '@utils/types';

function PoolByAddress(props: {pageProps: {address: string}}): ReactElement {
	const prices = useFetchPrices();

	const selectedPool = useMemo((): TPoolListItem | undefined => {
		return POOLS_LIST.find(pool => toAddress(pool.stakingAddress) === toAddress(props.pageProps.address));
	}, [props.pageProps.address]);

	if (!selectedPool) {
		return (
			<section className={'mx-auto grid w-full max-w-6xl'}>
				<div className={'rounded-lg border-4 border-neutral-900 bg-beige'}>
					<div className={'py-6'}>
						<h1 className={'text-center font-monument text-3xl font-bold md:text-7xl'}>{'NOT FOUND!'}</h1>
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
								{'Juice is not ready yet!'}
							</h2>
							<p className={'w-full text-base md:w-4/5 md:text-lg'}>
								{
									'This pool is not ready yet. Please check back later or go to the pools page to see the available pools.'
								}
							</p>
						</div>
						<div className={'mt-4 flex flex-col gap-2 md:flex-row'}>
							<Link href={'/pools'}>
								<button
									className={cl(
										'h-12 w-full md:w-[200px] rounded-lg border-2 border-neutral-900 text-center',
										'bg-yellow hover:bg-yellowHover transition-colors'
									)}>
									<b className={'text-nowrap'}>{'Go to pools'}</b>
								</button>
							</Link>
						</div>
					</div>
				</div>
			</section>
		);
	}

	return (
		<div className={'mx-auto w-full max-w-6xl'}>
			<Pool
				key={selectedPool.stakingAddress}
				prices={prices}
				pool={selectedPool}
				isListView={false}
			/>
		</div>
	);
}

PoolByAddress.getInitialProps = async ({query}: {query: {address: string}}) => {
	return {address: query.address};
};

export default PoolByAddress;
