import {useFetch} from '@builtbymom/web3/hooks/useFetch';
import {pricesSchema} from '@builtbymom/web3/types';
import {useDeepCompareMemo} from '@react-hookz/web';

import type {TPrices} from '@builtbymom/web3/types';

/******************************************************************************
 ** The useFetchPrices hook is used to fetch the prices of the tokens from
 ** the yDaemon API. It returns an object with the prices of the tokens,
 ** splitted by chain.
 *****************************************************************************/
function useFetchPrices(): TPrices {
	const {data: prices} = useFetch<TPrices>({
		endpoint: 'https://ydaemon.yearn.fi/1/prices/all',
		schema: pricesSchema
	});

	const pricesUpdated = useDeepCompareMemo((): TPrices => {
		if (!prices) {
			return {};
		}
		return prices;
	}, [prices]);

	return pricesUpdated;
}

export {useFetchPrices};
