import { useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import Typewriter from 'typewriter-effect';

type AnimatedSectionTitleProps = {
	word: string;
	className?: string;
};

const AnimatedSectionTitle: React.FC<AnimatedSectionTitleProps> = ({
	word,
	className = '',
}) => {
	const ref = useRef<HTMLHeadingElement>(null);
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				setIsVisible(
					entry.isIntersecting && entry.intersectionRatio > 0.4
				);
			},
			{ threshold: [0, 0.4, 1] }
		);

		if (ref.current) observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

	return (
		<h2
			ref={ref}
			className={twMerge('min-h-[1lh] text-4xl font-bold', className)}
		>
			<span className="sr-only">{word}</span>
			{isVisible && (
				<span aria-hidden="true">
					<Typewriter
						component="span"
						options={{
							autoStart: true,
							loop: false,
							delay: 75,
							cursor: '_',
						}}
						onInit={typewriter => {
							typewriter.typeString(word).start();
						}}
					/>
				</span>
			)}
		</h2>
	);
};

export default AnimatedSectionTitle;
