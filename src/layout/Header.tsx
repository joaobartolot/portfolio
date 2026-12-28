import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import Button from '../components/Button';
import { navigateToSection } from '../hooks/useSectionNavigation';

const Header = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [frostHeader, setFrostHeader] = useState(false);
	const headerRef = useRef<HTMLElement>(null);
	const menuButton = useRef<HTMLButtonElement>(null);
	const firstMenuLink = useRef<HTMLAnchorElement>(null);
	const [hideFast, setHideFast] = useState(false);

	// Close the mobile menu when switching to desktop.
	useEffect(() => {
		const updateLayout = () => {
			const md = window.matchMedia('(min-width: 768px)').matches;
			if (md) {
				setIsOpen(false);
				setHideFast(false);
				return;
			}
			setHideFast(true);
		};

		updateLayout();
		window.addEventListener('resize', updateLayout);

		return () => window.removeEventListener('resize', updateLayout);
	}, []);

	useEffect(() => {
		window.onscroll = () =>
			window.scrollY === 0 ? setFrostHeader(false) : setFrostHeader(true);

		return () => {
			window.onscroll = null;
		};
	}, []);

	useEffect(() => {
		if (!isOpen) return;

		firstMenuLink.current?.focus({ preventScroll: true });

		const handleEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;

			setIsOpen(false);
			if (headerRef.current?.contains(document.activeElement)) {
				menuButton.current?.focus({ preventScroll: true });
			}
		};

		const handleClickOutside = (event: MouseEvent) => {
			if (
				headerRef.current &&
				!headerRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		document.addEventListener('keydown', handleEscape);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
			document.removeEventListener('keydown', handleEscape);
		};
	}, [isOpen]);

	const topVariants = {
		closed: { rotate: 0, y: 0 },
		open: { rotate: 45, y: 8 },
	};

	const middleVariants = {
		closed: { opacity: 1 },
		open: { opacity: 0 },
	};

	const bottomVariants = {
		closed: { rotate: 0, y: 0 },
		open: { rotate: -45, y: -8, width: '100%' },
	};

	const handleHireMe = () => {
		setIsOpen(false);
		const nameField = document.querySelector<HTMLInputElement>(
			'#contact form #name'
		);
		navigateToSection('contact', nameField);
	};

	const handleAnchorClick = (
		event: React.MouseEvent<HTMLAnchorElement>,
		sectionId: string
	) => {
		if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		if (isOpen) {
			setIsOpen(false);
			menuButton.current?.focus({ preventScroll: true });
		}
		navigateToSection(sectionId);
	};

	return (
		<header
			ref={headerRef}
			className={twJoin(
				'fixed flex w-full items-center justify-center px-4 py-4 z-30',
				'md:px-12',
				!isOpen && hideFast ? 'delay-300' : '',
				isOpen && hideFast ? '' : 'transition-color duration-300',
				frostHeader && !isOpen ? 'bg-white/5 backdrop-blur-sm' : ''
			)}
		>
			<div className="relative flex w-full items-center justify-between">
				<button
					type="button"
					aria-label="Bartolot home"
					onClick={() => {
						setIsOpen(false);
						navigateToSection('hero');
					}}
					className={twJoin(
						'absolute left-1/2 z-40 -translate-x-1/2 cursor-pointer',
						'rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white',
						'md:static md:translate-x-0'
					)}
				>
					<img src="logo.svg" alt="" className="w-36" />
				</button>
				<button
					ref={menuButton}
					type="button"
					aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
					aria-expanded={isOpen}
					aria-controls="mobile-navigation"
					className="z-50 flex h-6 w-8 flex-col justify-around md:hidden"
					onClick={() => setIsOpen(!isOpen)}
				>
					<motion.span
						className="h-[3px] w-full rounded-full bg-white"
						variants={topVariants}
						animate={isOpen ? 'open' : 'closed'}
						transition={{ duration: 0.3 }}
					/>

					<motion.span
						className="h-[3px] w-[80%] rounded-full bg-white"
						variants={middleVariants}
						animate={isOpen ? 'open' : 'closed'}
						transition={{ duration: 0.3 }}
					/>

					<motion.span
						className="h-[3px] w-[70%] rounded-full bg-white"
						variants={bottomVariants}
						animate={isOpen ? 'open' : 'closed'}
						transition={{ duration: 0.3 }}
					/>
				</button>

				<Button
					onClick={handleHireMe}
					className="z-50 px-2 py-1 text-sm md:px-8 md:py-2 md:text-base"
				>
					Hire me
				</Button>

				<nav
					className={twJoin(
						'absolute inset-0 hidden h-full items-center justify-center space-x-12',
						'md:flex'
					)}
				>
					<a
						href="#about"
						onClick={e => handleAnchorClick(e, 'about')}
					>
						About
					</a>
					<a
						href="#experience"
						onClick={e => handleAnchorClick(e, 'experience')}
					>
						Experience
					</a>
					<a
						href="#projects"
						onClick={e => handleAnchorClick(e, 'projects')}
					>
						Projects
					</a>
				</nav>
			</div>
			<motion.nav
				id="mobile-navigation"
				inert={!isOpen}
				initial={{ x: '-100%' }} // Start completely off-screen to the left
				animate={{ x: isOpen ? 0 : '-100%' }} // Slide in to `left-0`
				exit={{ x: '-100%' }} // Slide out when closed
				transition={{
					type: 'tween',
					duration: 0.4,
					ease: 'easeOut',
				}}
				className={twJoin(
					'md:hidden absolute top-0 left-0 overflow-hidden bg-white/5 backdrop-blur-sm',
					'z-40 flex flex-col items-start space-y-6 py-24 pl-4 pr-24 rounded-br-[30px]'
				)}
			>
				<a
					ref={firstMenuLink}
					href="#about"
					onClick={e => handleAnchorClick(e, 'about')}
				>
					About
				</a>
				<a
					href="#experience"
					onClick={e => handleAnchorClick(e, 'experience')}
				>
					Experience
				</a>
				<a
					href="#projects"
					onClick={e => handleAnchorClick(e, 'projects')}
				>
					Projects
				</a>
			</motion.nav>
		</header>
	);
};

export default Header;
