'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import {motion} from 'framer-motion';
import {cl} from '@builtbymom/web3/utils';

import type {LoaderComponent} from 'next/dynamic';
import type {ReactElement} from 'react';
import type {LottieProps} from 'react-lottie';

export function LottieAnimation({animationData, className}: {animationData: unknown; className: string}): ReactElement {
	const Lottie = dynamic(async (): LoaderComponent<LottieProps> => import('react-lottie') as any, {
		ssr: false
	});

	const defaultOptions = {
		loop: true,
		autoplay: true,
		animationData,
		rendererSettings: {
			preserveAspectRatio: 'xMidYMid slice'
		}
	};

	return (
		<motion.div
			initial={{opacity: 0}}
			animate={{opacity: 1}}
			transition={{duration: 0.2}}
			className={cl('h-[105%]', className)}>
			<Lottie options={defaultOptions} />
		</motion.div>
	);
}
