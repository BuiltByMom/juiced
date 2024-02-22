import React, {Fragment} from 'react';
import {Toaster} from 'react-hot-toast';
import {Roboto_Mono} from 'next/font/google';
import localFont from 'next/font/local';
import Head from 'next/head';
import {PoolContextApp} from 'contexts/usePools';
import {WalletContextApp} from '@builtbymom/web3/contexts/useWallet';
import {WithMom} from '@builtbymom/web3/contexts/WithMom';
import {localhost} from '@builtbymom/web3/utils/wagmi';
import {IconCheck} from '@icons/IconCheck';
import {IconCircleCross} from '@icons/IconCircleCross';
import {mainnet} from '@wagmi/chains';
import {Header} from '@common/Header';
import Meta from '@common/Meta';

import type {AppProps} from 'next/app';
import type {ReactElement} from 'react';

import '../style.css';

const monument = localFont({
	variable: '--font-monument',
	display: 'swap',
	src: [
		{
			path: '../public/fonts/MonumentExtended-Regular.woff2',
			weight: '400',
			style: 'normal'
		},
		{
			path: '../public/fonts/MonumentExtended-Ultrabold.woff2',
			weight: '800',
			style: 'normal'
		}
	]
});

const roboto = Roboto_Mono({
	variable: '--font-roboto',
	display: 'swap',
	subsets: ['latin']
});

function MyApp({Component, ...props}: AppProps): ReactElement {
	return (
		<>
			<Head>
				<script
					defer
					data-domain={'juiced.app'}
					src={'/js/script.js'}
				/>
				<style
					jsx
					global>
					{`
						html {
							font-family: ${roboto.className};
						}
					`}
				</style>
			</Head>
			<Meta />
			<WithMom
				supportedChains={[mainnet, localhost]}
				tokenLists={[
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/1/tokenlistooor.json',
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/1/yearn.json',
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/1/ajna.json',
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/1/coingecko.json'
				]}>
				<WalletContextApp>
					<PoolContextApp>
						<Fragment>
							<Header />
							<main
								className={`relative mx-auto mb-0 flex min-h-screen w-full flex-col ${roboto.variable} ${monument.variable}`}>
								<Component {...props} />
							</main>
						</Fragment>
					</PoolContextApp>
				</WalletContextApp>
			</WithMom>
			<Toaster
				toastOptions={{
					duration: 5000,
					className: 'toast',
					success: {
						icon: <IconCheck className={'size-5 min-h-5 min-w-5 -mr-1 pt-1.5'} />,
						iconTheme: {
							primary: 'black',
							secondary: '#F1EBD9'
						}
					},
					error: {
						icon: <IconCircleCross className={'size-5 min-h-5 min-w-5 -mr-1 pt-1.5'} />,
						iconTheme: {
							primary: 'black',
							secondary: '#F1EBD9'
						}
					}
				}}
				position={'top-right'}
			/>
		</>
	);
}

export default MyApp;
