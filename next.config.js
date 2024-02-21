/* eslint-disable @typescript-eslint/explicit-function-return-type */
const withPWA = require('next-pwa')({
	dest: 'public',
	disable: process.env.NODE_ENV !== 'production'
});
const {PHASE_EXPORT} = require('next/constants');

module.exports = phase =>
	withPWA({
		assetPrefix: process.env.IPFS_BUILD === 'true' || phase === PHASE_EXPORT ? './' : '/',
		images: {
			remotePatterns: [
				{
					protocol: 'https',
					hostname: 'rawcdn.githack.com'
				},
				{
					protocol: 'https',
					hostname: 'raw.githubusercontent.com'
				},
				{
					protocol: 'https',
					hostname: 'assets.smold.app'
				}
			]
		},
		redirects() {
			return [
				{
					source: '/github',
					destination: 'https://github.com/BuiltByMom/LookMom',
					permanent: true
				}
			];
		},
		env: {
			PROJECT_SLUG: 'build_by_mom',
			JSON_RPC_URL: {
				1: 'https://rpc.tenderly.co/fork/50c52e5a-67bb-4dda-bc8b-0ee3f911dac1',
				10: process.env.RPC_URL_OPTIMISM,
				137: process.env.RPC_URL_POLYGON,
				250: process.env.RPC_URL_FANTOM,
				1337: 'http://localhost:8080',
				42161: process.env.RPC_URL_ARBITRUM
			},
			ALCHEMY_KEY: process.env.ALCHEMY_KEY,
			INFURA_KEY: process.env.INFURA_KEY,
			RPC_URL_OPTIMISM_YEARN: process.env.RPC_URL_OPTIMISM_YEARN,
			WALLETCONNECT_PROJECT_ID: process.env.WALLETCONNECT_PROJECT_ID,
			SMOL_ASSETS_URL: 'https://assets.smold.app/api',
			INCENTIVIZE_CONTRACT: process.env.INCENTIVIZE_CONTRACT,
			ZAP_IN_ADDRESS: '0x37F350DC357222E823620d473d0289C12e1AcCDC',
			INCENTIVE_CONTRACT: '0x5f28A04A346A9DF69f01e9dF5D51161E90307Cd5'
		}
	});
