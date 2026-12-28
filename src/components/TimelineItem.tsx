import { motion, useTransform, type MotionValue } from 'framer-motion'
import useMedia from '../hooks/useMedia'
import { Experience } from '../types/experience'
import CompanyIcon from './CompanyIcon'

interface TimelineItemProps {
	experience: Experience
	progress: MotionValue<number>
	start: number
	end: number
}

const TimelineItem: React.FC<TimelineItemProps> = ({
	experience,
	progress,
	start,
	end,
}) => {
	const { md } = useMedia()
	const itemProgress = useTransform(progress, [start, end], [0, 1])
	const opacity = useTransform(itemProgress, [0.45, 1], [0, 1])
	const x = useTransform(opacity, [0, 1], [-100, 0])
	const y = useTransform(opacity, [0, 1], [-50, 0])

	return (
		<div
			className="flex flex-col md:flex-1 md:flex-row md:min-h-[165px]"
		>
			<CompanyIcon
				icon={experience.icon}
				progress={itemProgress}
			/>
			<motion.div
				style={{ opacity, x: md ? x : 0, y: md ? 0 : y }}
				className="px-4 text-start text-sm md:pb-4"
			>
				<h3 className="font-bold">
					{experience.role} at {experience.company}
				</h3>
				<div className="font-light">{experience.location}</div>
				<div className="mb-2.5 text-xs">{experience.period}</div>
				<div className="max-w-prose md:max-w-[250px] text-xs">
					{experience.description}
				</div>
			</motion.div>
		</div>
	)
}

export default TimelineItem
