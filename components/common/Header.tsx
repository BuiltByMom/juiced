import React from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useWeb3} from '@builtbymom/web3/contexts/useWeb3';
import {cl, truncateHex} from '@builtbymom/web3/utils';
import {useAccountModal} from '@rainbow-me/rainbowkit';

import type {ReactElement} from 'react';

function Header(): ReactElement {
	const pathname = usePathname();
	const {onConnect, address, ens} = useWeb3();
	const {openAccountModal} = useAccountModal();

	const tabs = [
		{href: '/', label: 'About'},
		{href: '/pools', label: 'Pools'},
		{href: '/incentivise', label: 'Incentivise'},
		{href: '#docs', label: 'Docs', target: '_blank'},
		{href: '#twitter', label: 'Twitter', target: '_blank'}
	];

	return (
		<header className={'mx-auto grid w-full max-w-6xl'}>
			<div className={'z-10 my-4 flex w-full justify-between px-10'}>
				<div className={'flex gap-x-6'}>
					{tabs.map(({href, label, target}) => (
						<Link
							key={href}
							href={href}
							target={target}>
							<p
								title={label}
								className={cl(
									'hover-fix text-center',
									pathname === href
										? 'font-bold text-neutral-900'
										: 'text-[#552E08] transition-all hover:text-neutral-900 hover:font-bold'
								)}>
								{label}
							</p>
						</Link>
					))}
				</div>
				<div className={''}>
					<button
						suppressHydrationWarning
						onClick={address ? openAccountModal : onConnect}
						className={'text-base font-bold'}>
						{address && ens ? ens : address ? truncateHex(address, 6) : 'Connect Wallet'}
					</button>
				</div>
			</div>
		</header>
	);
}

export {Header};
