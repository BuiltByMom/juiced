import {type ReactElement, useMemo, useState} from 'react';
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem} from 'components/common/Commands.Primitive';
import {cl} from '@builtbymom/web3/utils';
import {IconChevronBoth} from '@icons/IconChevronBoth';
import * as Popover from '@radix-ui/react-popover';
import {useIsMounted} from '@react-hookz/web';
import {toSafeChainID} from '@utils/helpers';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TAddress} from '@builtbymom/web3/types';
import type {TPoolListItem} from '@utils/types';

type TOption = {value: TAddress; label: string; chainID: number; quoteAddress: TAddress; collateralAddress: TAddress};

export function PoolsPopoverSelector({
	options,
	onSelect
}: {
	options: TPoolListItem[];
	onSelect: (token: TAddress) => void;
}): ReactElement {
	const isMounted = useIsMounted();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<TAddress | undefined>(undefined);

	const tokensWithBalance = useMemo(
		(): TOption[] =>
			options.map(
				(option): TOption => ({
					value: option.vaultAddress,
					label: option.poolName,
					chainID: option.chainID,
					collateralAddress: option.collateralAddress,
					quoteAddress: option.quoteAddress
				})
			),
		[options]
	);

	const currentToken = useMemo(
		(): TOption | undefined => tokensWithBalance.find((token): boolean => token.value === selectedTokenAddress),
		[selectedTokenAddress, tokensWithBalance]
	);

	const [isOpen, set_isOpen] = useState(false);
	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={set_isOpen}>
			<Popover.Trigger asChild>
				<button
					role={'combobox'}
					aria-expanded={isOpen}
					className={cl(
						'h-10 rounded-lg border-2 border-neutral-900 bg-beige p-2 outline-none focus:outline',
						'flex flex-row items-center justify-between w-full'
					)}>
					<p className={'truncate text-base'}>
						{isMounted() && currentToken?.label ? currentToken?.label : 'Select pool...'}
					</p>
					<IconChevronBoth className={'size-4'} />
				</button>
			</Popover.Trigger>

			<Popover.Content
				className={cl(
					'z-50 min-w-[8rem] overflow-hidden p-2',
					'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
					'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
					'data-[side=bottom]:slide-in-from-top-2 w-full',
					'DropdownMenuContent'
				)}>
				<Command>
					<CommandInput placeholder={'Search pool...'} />
					<CommandEmpty>{'Pool not found.'}</CommandEmpty>
					<CommandGroup className={'max-h-72 overflow-y-auto'}>
						{tokensWithBalance.map(token => (
							<CommandItem
								key={token.value}
								value={token.label}
								className={cl(
									'relative flex cursor-pointer items-center rounded-lg px-4 py-2 mb-1',
									'outline-none select-none transition-colors',
									'text-neutral-800 group',
									'focus:bg-neutral-300 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
									'bg-neutral-0/0 hover:bg-neutral-900/10 ',
									currentToken?.value === token.value ? 'bg-neutral-900/10' : ''
								)}
								onSelect={selectedNetwork => {
									if (selectedNetwork === currentToken?.label) {
										return;
									}
									set_selectedTokenAddress(token.value);
									onSelect(token.value);
									set_isOpen(false);
								}}>
								<div className={'flex items-center gap-2'}>
									<div className={'flex'}>
										<ImageWithFallback
											alt={''}
											width={24}
											height={24}
											src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(token.chainID)}/${
												token.collateralAddress
											}/logo-32.png`}
											className={'size-8'}
										/>
										<ImageWithFallback
											alt={''}
											width={24}
											height={24}
											src={`${process.env.SMOL_ASSETS_URL}/token/${toSafeChainID(token.chainID)}/${
												token.quoteAddress
											}/logo-32.png`}
											className={'-ml-3 size-8'}
										/>
									</div>
									<div>
										<b className={'text-sm'}>{token.label}</b>
									</div>
								</div>
							</CommandItem>
						))}
					</CommandGroup>
				</Command>
			</Popover.Content>
		</Popover.Root>
	);
}
