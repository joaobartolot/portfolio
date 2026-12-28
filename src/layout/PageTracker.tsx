import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import useActiveSection from '../hooks/useActiveSection';

const PageTracker = () => {
	const activeId = useActiveSection(0.5);
	const [offset, setOffset] = useState(60);

	// Update offset based on screen width
	useEffect(() => {
		const updateOffset = () => {
			setOffset(
				window.matchMedia('(min-width: 768px)').matches ? 72 : 60
			);
		};

		updateOffset(); // Set initial value
		window.addEventListener('resize', updateOffset);

		return () => window.removeEventListener('resize', updateOffset);
	}, []);

	// Get all sections dynamically
	const sections = Array.from(
		document.querySelectorAll('[data-section]')
	).map(section => section.id);

	const handleClick = (id: string) => {
		const sectionElement = document.getElementById(id);

		if (sectionElement) {
			const sectionPosition =
				sectionElement.getBoundingClientRect().top +
				window.scrollY -
				offset;

			window.scrollTo({
				top: sectionPosition,
				behavior: 'smooth',
			});
		}
	};

	return (
		<nav
			aria-label="Page sections"
			className="hidden fixed top-1/2 right-4 -translate-y-1/2 md:flex flex-col gap-4 z-30"
		>
			{sections.map(id => (
				<button
					key={id}
					type="button"
					aria-label={id === 'hero' ? 'Home' : id}
					aria-current={activeId === id ? 'location' : undefined}
					className={twJoin(
						'relative h-4 w-4 cursor-pointer rounded-full border-3 transition-all',
						'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white',
						activeId === id ? 'border-white' : 'border-gray-500'
					)}
					onClick={() => handleClick(id)}
				>
					<motion.span
						className="absolute inset-0 bg-white rounded-full"
						initial={{ scale: 0 }}
						animate={{ scale: activeId === id ? 1 : 0 }}
						transition={{ duration: 0.3 }}
					/>
				</button>
			))}
		</nav>
	);
};

export default PageTracker;
