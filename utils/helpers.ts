import {handleInputChangeValue, toBigInt, toNormalizedBN} from '@builtbymom/web3/utils';

import type {ChangeEvent} from 'react';
import type {TNormalizedBN} from '@builtbymom/web3/types';

export function toSafeChainID(chainID: number): number {
	if (chainID === 1337) {
		return 1;
	}
	return chainID;
}

export function onInput(
	e: ChangeEvent<HTMLInputElement>,
	decimals: number,
	balance: TNormalizedBN | undefined
): TNormalizedBN | undefined {
	if ((e.target as any).value === '') {
		return undefined;
	}
	const expectedNewValue = handleInputChangeValue((e.target as any).value, decimals);
	if (expectedNewValue.raw > toBigInt(balance?.raw)) {
		return balance;
	}
	return handleInputChangeValue((e.target as any).value, decimals);
}

export function convertToYVToken(value: bigint, decimals: number, pps: bigint): TNormalizedBN {
	return toNormalizedBN((value * toBigInt(10 ** decimals)) / pps, decimals);
}

export function convertToYVYVToken(value: bigint, decimals: number, pps: bigint, underPps: bigint): TNormalizedBN {
	return toNormalizedBN((value * toBigInt(10 ** decimals) * toBigInt(10 ** decimals)) / pps / underPps, decimals);
}

export function getNextThursday(): string {
	const today = new Date();
	const dayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
	const daysUntilNextThursday = (11 - dayOfWeek) % 7;
	today.setDate(today.getDate() + daysUntilNextThursday);
	const date = today.getDate();

	let ordinalSuffix;

	switch (date) {
		case 1:
		case 21:
		case 31:
			ordinalSuffix = 'st';
			break;
		case 2:
		case 22:
			ordinalSuffix = 'nd';
			break;
		case 3:
		case 23:
			ordinalSuffix = 'rd';
			break;
		default:
			ordinalSuffix = 'th';
	}

	return `Thursday ${date}${ordinalSuffix}`;
}
