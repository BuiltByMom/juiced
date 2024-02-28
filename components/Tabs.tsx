import {type ReactElement, useState} from 'react';
import {cl} from '@builtbymom/web3/utils';

import {ClaimTab} from './Tabs.Claim';
import {DepositTab} from './Tabs.Deposit';
import {WithdrawTab} from './Tabs.Withdraw';

import type {TPoolData, TPoolListItem, TRewardData} from '@utils/types';

export function Tabs(props: {
	pool: TPoolListItem;
	poolData: TPoolData;
	rewardsData: TRewardData[];
	onRefreshPoolData: VoidFunction;
	onRefreshRewardsData: VoidFunction;
}): ReactElement {
	const [selectedTab, set_selectedTab] = useState<number>(0);

	return (
		<div className={cl('relative border-2 rounded-lg border-neutral-900 overflow-hidden bg-orange')}>
			<div className={'grid grid-cols-3'}>
				<button
					onClick={() => set_selectedTab(0)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-tl-none rounded-bl-none rounded-tr-none border-b-2 border-r-2 rounded-lg py-2',
						selectedTab === 0 ? 'bg-orange border-transparent font-bold' : 'bg-beige border-neutral-900',
						selectedTab === 1 ? '' : 'rounded-br-none'
					)}>
					<span className={'text-base md:text-lg'}>{'Deposit'}</span>
				</button>
				<button
					onClick={() => set_selectedTab(1)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-tl-none rounded-tr-none border-b-2 rounded-lg py-2',
						selectedTab === 0 ? 'border-l-2 rounded-br-none' : 'border-r-2 rounded-bl-none',
						selectedTab === 1 ? 'bg-orange border-transparent font-bold' : 'bg-beige border-neutral-900'
					)}>
					<span className={'text-base md:text-lg'}>{'Claim'}</span>
				</button>
				<button
					onClick={() => set_selectedTab(2)}
					className={cl(
						'flex space-x-2 items-center justify-center',
						'w-full rounded-br-none rounded-tl-none rounded-tr-none border-b-2 border-l-2 py-2 rounded-lg',
						selectedTab === 1 ? '' : 'rounded-bl-none',
						selectedTab === 2 ? 'bg-orange border-transparent font-bold' : 'bg-beige border-neutral-900'
					)}>
					<span className={'text-base md:text-lg'}>{'Withdraw'}</span>
				</button>
			</div>

			<div className={'min-h-[140px] p-6'}>
				{selectedTab === 0 ? <DepositTab {...props} /> : null}
				{selectedTab === 1 ? <ClaimTab {...props} /> : null}
				{selectedTab === 2 ? <WithdrawTab {...props} /> : null}
			</div>
		</div>
	);
}
