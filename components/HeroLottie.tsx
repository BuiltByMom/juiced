'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import {motion} from 'framer-motion';

import hero from '../public/hero.json';

import type {LoaderComponent} from 'next/dynamic';
import type {ReactElement} from 'react';
import type {LottieProps} from 'react-lottie';

function HeroLottie(): ReactElement {
	const Lottie = dynamic(async (): LoaderComponent<LottieProps> => import('react-lottie') as any, {
		ssr: false
	});

	const defaultOptions = {
		loop: true,
		autoplay: true,
		animationData: hero,
		rendererSettings: {
			preserveAspectRatio: 'xMidYMid slice'
		}
	};

	return (
		<motion.div
			initial={{opacity: 0}}
			animate={{opacity: 1}}
			transition={{duration: 0.2}}
			className={'h-[397px] bg-blue'}>
			<Lottie
				options={defaultOptions}
				height={397}
			/>
		</motion.div>
	);
}

export {HeroLottie};
