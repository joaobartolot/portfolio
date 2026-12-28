import { motion } from 'framer-motion'
import React, { useLayoutEffect, useRef, useState } from 'react'

const modalVariants = {
	hidden: {
		scale: 0,
		opacity: 0,
	},
	visible: {
		scale: 1,
		opacity: 1,
	},
}

interface EmailFeedbackModalProps {
	isOpen: boolean
	onClose: () => void
	isSuccess: boolean
}

const EmailFeedbackModal: React.FC<EmailFeedbackModalProps> = ({
	isOpen,
	onClose,
	isSuccess,
}) => {
	const [isClosing, setIsClosing] = useState(false)

	const dialogRef = useRef<HTMLDialogElement>(null)

	useLayoutEffect(() => {
		const dialog = dialogRef.current
		if (!isOpen || !dialog) return
		dialog.showModal()
		return () => dialog.close()
	}, [isOpen])

	const handleClose = () => {
		setIsClosing(true)
	}

	const handleAnimationComplete = () => {
		if (isClosing) {
			dialogRef.current?.close()
			setIsClosing(false)
			onClose()
		}
	}

	if (!isOpen && !isClosing) return null

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="feedback-title"
			aria-describedby="feedback-description"
			className="fixed inset-0 m-auto overflow-visible bg-transparent p-0 text-white backdrop:bg-black/40"
			onCancel={event => {
				event.preventDefault()
				handleClose()
			}}
			onClick={event => {
				if (event.target === event.currentTarget) handleClose()
			}}
		>
			<div className="relative">
				<motion.div
					initial={{ scale: 0 }}
					animate={!isClosing ? { scale: 1 } : { scale: 0 }}
					className="absolute bottom-0 top-0 left-0 right-0 bg-white/5 backdrop-blur-sm rounded-2xl shadow-lg"
				/>
				<motion.div
					className="relative"
					variants={modalVariants}
					initial="hidden"
					animate={!isClosing ? 'visible' : 'hidden'}
					onAnimationComplete={handleAnimationComplete}
				>
					<button
						aria-label="Close message"
						onClick={handleClose}
						className="absolute top-5 right-5 z-50 font-black text-2xl cursor-pointer"
					>
						<img
							src="/multiply.png"
							alt=""
							className="w-5"
						/>
					</button>
					<div
						className="flex flex-col justify-center items-center font-bold w-xs max-w-[90vw] md:w-sm aspect-[4/3] rounded-2xl shadow-lg text-center"
					>
						<img
							src={isSuccess ? '/email-sent.png' : '/error.png'}
							alt=""
							className="w-10 py-4 mx-auto"
						/>
						<h2 id="feedback-title" className="text-4xl">
							{isSuccess ? 'Got it!' : 'Oops!'}
						</h2>
						<p id="feedback-description" className="py-2">
							{isSuccess
								? 'Your message is on its way.'
								: 'I couldn’t send your message.'}
						</p>

						{isSuccess ? (
							<span className="text-secondary">Thank you!</span>
						) : (
							<p>
								Please try again or email me at
								<br />
								<a
									href="mailto:jvcbartolot@gmail.com"
									className="text-secondary hover:underline"
								>
									jvcbartolot@gmail.com
								</a>
								.
							</p>
						)}
					</div>
				</motion.div>
			</div>
		</dialog>
	)
}

export default EmailFeedbackModal
