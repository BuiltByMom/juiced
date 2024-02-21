'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import {motion} from 'framer-motion';

import hero from '../public/hero.json';

import type {ReactElement} from 'react';

function HeroLottie(): ReactElement {
	const Lottie = dynamic(async () => import('lottie-react'), {ssr: false});

	return (
		<motion.div
			initial={{opacity: 0}}
			animate={{opacity: 1}}
			transition={{duration: 0.2}}
			className={'h-[397px] bg-blue'}>
			<Lottie animationData={hero} />
		</motion.div>
	);
}

export {HeroLottie};
