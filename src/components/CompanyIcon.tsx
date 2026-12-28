import { motion, useTransform, type MotionValue } from 'framer-motion'
import { twJoin } from 'tailwind-merge'
import useMedia from '../hooks/useMedia'

interface CompanyIconProps {
	icon: string
	progress: MotionValue<number>
}

const CompanyIcon: React.FC<CompanyIconProps> = ({
	icon,
	progress,
}) => {
	const { md } = useMedia()

	const opacity = useTransform(progress, [0, 0.45], [0, 1])
	const stickX = useTransform(opacity, [0, 1], [50, 0])
	const stickY = useTransform(opacity, [0, 1], [-100, 0])
	const iconX = useTransform(opacity, [0, 1], [md ? -80 : 40, 0])
	const iconY = useTransform(opacity, [0, 1], [md ? -80 : -40, 0])
	const dot = useTransform(progress, [0.45, 0.75], [0, 1])

	return (
		<motion.div className="relative my-10 md:mx-8 md:my-0 md:pt-14">
			<motion.div
				style={{ opacity, x: md ? 0 : stickX, y: md ? stickY : 0 }}
				className={twJoin(
					'bg-secondary z-10 h-[2px] w-[24px]',
					'md:h-[100%] md:w-[2px]'
				)}
			/>
			<motion.div
				style={{ opacity, x: iconX, y: iconY }}
				className={twJoin(
					'absolute -translate-y-[52%] translate-x-1/2 rounded-[90px] rounded-bl-lg',
					'bg-secondary h-fit w-fit rotate-45 overflow-hidden p-1',
					'md:top-0 md:-translate-x-[48%] md:translate-y-0 md:rounded-full md:rounded-br-lg'
				)}
			>
				<div className="bg-secondary overflow-hidden rounded-full">
					<img
						src={icon}
						alt=""
						className="aspect-square w-12 min-w-12 -rotate-45"
					/>
				</div>
			</motion.div>
			<motion.div
				style={{ scale: dot, opacity: dot }}
				className={twJoin(
					'bg-secondary absolute -left-0.5 h-3 w-3 -translate-x-1/2 -translate-y-[60%] rounded-full',
					'md:left-0 md:-translate-x-[40%] md:-translate-y-[50%]'
				)}
			/>
		</motion.div>
	)
}

export default CompanyIcon
