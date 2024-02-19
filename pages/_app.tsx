import React, {Fragment} from 'react';
import {Toaster} from 'react-hot-toast';
import localFont from 'next/font/local';
import Head from 'next/head';
import Link from 'next/link';
import {WalletContextApp} from '@builtbymom/web3/contexts/useWallet';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {WithMom} from '@builtbymom/web3/contexts/WithMom';
import {truncateHex} from '@builtbymom/web3/utils';
import {localhost} from '@builtbymom/web3/utils/wagmi';
import {IconCheck} from '@icons/IconCheck';
import {IconCircleCross} from '@icons/IconCircleCross';
import {useAccountModal} from '@rainbow-me/rainbowkit';
import {mainnet} from '@wagmi/chains';
import Meta from '@common/Meta';

import type {AppProps} from 'next/app';
import type {ReactElement} from 'react';

import '../style.css';

const aeonik = localFont({
	variable: '--font-aeonik',
	display: 'swap',
	src: [
		{
			path: '../public/fonts/AeonikFono-Regular.woff2',
			weight: '400',
			style: 'normal'
		},
		{
			path: '../public/fonts/AeonikFono-Bold.woff2',
			weight: '700',
			style: 'normal'
		}
	]
});

function Header(): ReactElement {
	const {onConnect, address, ens} = useWeb3();
	const {openAccountModal} = useAccountModal();

	return (
		<header className={'mx-auto grid w-full max-w-6xl'}>
			<div className={'z-10 my-10 w-full md:mb-16 md:w-1/2 md:pr-4'}>
				<div className={'mb-10 flex gap-10'}>
					<Link href={'/'}>{'Index'}</Link>
					<Link href={'pools'}>{'Pools'}</Link>
				</div>
				<div className={'rounded-2xl border-2 border-neutral-900 bg-beige p-6'}>
					<b className={'mb-2 block text-xl text-neutral-900'}>
						{'Freshly squeezed and bursting with yield.'}
					</b>
					<p className={'mb-4 block whitespace-break-spaces text-base md:text-xl'}>
						{'Let Yearn auto compound your rewards or claim them for yourself. '}
					</p>
					<button
						suppressHydrationWarning
						onClick={address ? openAccountModal : onConnect}
						className={'h-10 rounded-lg border-2 border-neutral-900 bg-yellow px-5 text-base font-bold'}>
						{address && ens ? ens : address ? truncateHex(address, 6) : 'Connect Wallet'}
					</button>
				</div>
			</div>
		</header>
	);
}

function MyApp({Component, ...props}: AppProps): ReactElement {
	return (
		<>
			<Head>
				<style
					jsx
					global>
					{`
						html {
							font-family: ${aeonik.style.fontFamily};
						}
					`}
				</style>
			</Head>
			<Meta />
			<WithMom
				supportedChains={[mainnet, localhost]}
				tokenLists={[
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/yearn.json',
					'https://raw.githubusercontent.com/SmolDapp/tokenLists/main/lists/ajna.json'
				]}>
				<WalletContextApp>
					<Fragment>
						<Header />
						<main className={`relative mx-auto mb-0 flex min-h-screen w-full flex-col ${aeonik.variable}`}>
							<Component {...props} />
						</main>
					</Fragment>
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
				position={'top-left'}
			/>
		</>
	);
}

export default MyApp;
