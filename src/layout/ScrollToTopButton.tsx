import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import useActiveSection from '../hooks/useActiveSection'
import { navigateToSection } from '../hooks/useSectionNavigation'

const ScrollToTopButton = () => {
	const activeSection = useActiveSection(0.4)
	const [position, setPosition] = useState<'top' | 'middle' | 'bottom'>('top')

	const variants = {
		top: { opacity: 0 },
		middle: { opacity: 1 },
		bottom: { bottom: 90, opacity: 1 },
	}

	useEffect(() => {
		if (!activeSection) {
			setPosition('top')
			return
		}
		if (activeSection === 'hero') {
			setPosition('top')
			return
		} else if (activeSection === 'contact') {
			setPosition('bottom')
			return
		}
		setPosition('middle')
	}, [activeSection])

	return (
		<motion.button
			aria-label="Back to top"
			inert={position === 'top'}
			initial={{ opacity: 0 }}
			variants={variants}
			animate={position}
			transition={{ duration: 0.2, ease: 'easeIn' }}
			className="bg-blue-700 hover:bg-violet-700 fixed right-5 bottom-5 z-50 cursor-pointer rounded-2xl p-2 md:hidden"
			onClick={() => navigateToSection('hero')}
		>
			<img
				src="/arrow.png"
				alt=""
				className="aspect-square w-8 rotate-180"
			/>
		</motion.button>
	)
}

export default ScrollToTopButton
