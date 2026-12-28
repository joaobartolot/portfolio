import { motion } from 'framer-motion'
import { twJoin } from 'tailwind-merge'

interface PaginationProps {
	length: number
	activeIndex: number
	onChange: (index: number) => void
	className?: string
}

const Pagination = ({
	length,
	activeIndex,
	onChange,
	className,
}: PaginationProps) => {
	return (
		<div
			className={twJoin(
				'lg:hidden flex justify-center gap-3 mt-6',
				className
			)}
		>
			{Array.from({ length }).map((_, index) => (
				<button
					key={index}
					type="button"
					aria-label={`Show project ${index + 1} of ${length}`}
					aria-current={index === activeIndex ? 'true' : undefined}
					className="relative cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
					onClick={() => onChange(index)}
				>
					<span
						className={twJoin(
							'block w-4 h-4 rounded-full border-3 transition-all',
							activeIndex === index
								? 'border-white'
								: 'border-gray-500'
						)}
					>
						<motion.span
							className="absolute inset-0 bg-white rounded-full"
							initial={{ scale: 0 }}
							animate={{ scale: activeIndex === index ? 1 : 0 }}
							transition={{ duration: 0.3 }}
						/>
					</span>
				</button>
			))}
		</div>
	)
}

export default Pagination
