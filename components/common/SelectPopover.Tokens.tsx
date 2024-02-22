import {type ReactElement, useMemo, useState} from 'react';
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem} from 'components/common/Commands.Primitive';
import useWallet from '@builtbymom/web3/contexts/useWallet';
import {useTokenList} from '@builtbymom/web3/contexts/WithTokenList';
import {cl, formatAmount, toAddress} from '@builtbymom/web3/utils';
import {IconChevronBoth} from '@icons/IconChevronBoth';
import * as Popover from '@radix-ui/react-popover';
import {useIsMounted} from '@react-hookz/web';
import {ImageWithFallback} from '@common/ImageWithFallback';

import type {TAddress, TToken} from '@builtbymom/web3/types';

type TOption = {value: TToken; label: string};

export function TokenPopoverSelector({
	options,
	onSelect
}: {
	options: TToken[];
	onSelect: (token: TAddress) => void;
}): ReactElement {
	const isMounted = useIsMounted();
	const [selectedTokenAddress, set_selectedTokenAddress] = useState<TAddress | undefined>(undefined);
	const {getBalance} = useWallet();
	const {getToken} = useTokenList();
	const [isOpen, set_isOpen] = useState(false);

	const tokensWithBalance = useMemo(
		(): TOption[] => options.map((token): TOption => ({value: token, label: token.symbol})),
		[options]
	);

	const currentToken = useMemo(
		(): TOption | undefined =>
			tokensWithBalance.find((token): boolean => token.value.address === selectedTokenAddress),
		[selectedTokenAddress, tokensWithBalance]
	);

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
					<div className={cl('relative flex justify-center items-center')}>
						{currentToken && (
							<ImageWithFallback
								width={24}
								height={24}
								className={'size-6 mr-2'}
								alt={currentToken.label}
								src={
									getToken({
										address: toAddress(currentToken.value.address),
										chainID: currentToken.value.chainID
									})?.logoURI || ''
								}
								altSrc={`${process.env.SMOL_ASSETS_URL}/token/${currentToken.value.chainID}/${currentToken.value.address}/logo-32.png`}
							/>
						)}
						<p className={'truncate text-base'}>
							{isMounted() && currentToken?.label ? currentToken?.label : 'Select token...'}
						</p>
					</div>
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
					<CommandInput placeholder={'Search token...'} />
					<CommandEmpty>{'No token found.'}</CommandEmpty>
					<CommandGroup className={'max-h-72 overflow-y-auto'}>
						{tokensWithBalance.map(token => (
							<CommandItem
								key={token.value.address}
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
									set_selectedTokenAddress(token.value.address);
									onSelect(token.value.address);
									set_isOpen(false);
								}}>
								<ImageWithFallback
									width={28}
									height={28}
									className={'size-8 mr-4 mt-0.5'}
									alt={token.label}
									src={
										getToken({
											address: toAddress(token.value.address),
											chainID: token.value.chainID
										})?.logoURI || ''
									}
									altSrc={`${process.env.SMOL_ASSETS_URL}/token/${token.value.chainID}/${token.value.address}/logo-32.png`}
								/>
								<div>
									<b className={'text-sm'}>{token.label}</b>
									<p className={'-mt-0.5 text-xs text-neutral-700/60'}>
										{formatAmount(
											getBalance({address: token.value.address, chainID: 1}).display,
											2,
											token.value.decimals
										)}
									</p>
								</div>
							</CommandItem>
						))}
					</CommandGroup>
				</Command>
			</Popover.Content>
		</Popover.Root>
	);
}
