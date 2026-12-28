import type { Ref } from 'react'
import Button from './Button'

interface GameInstructionsProps {
	loading: boolean
	loadFailed: boolean
	startButton: Ref<HTMLButtonElement>
	gameOver: boolean
	score: number
	handleRetry: () => void
	handleHowTo: () => void
	handleStart: () => void
}

const GameInstructions = ({
	loading,
	loadFailed,
	startButton,
	gameOver = false,
	score = 0,
	handleRetry,
	handleHowTo,
	handleStart,
}: GameInstructionsProps) => {
	return (
		<div className="flex h-full w-full items-center justify-center">
			{gameOver ? (
				<div className="flex flex-col gap-6">
					<div className="flex flex-col justify-center gap-1">
						<h2 className="font-display text-3xl">GAME OVER</h2>
						<p className="max-w-96">
							Mission failed, but don’t worry, we have a backup,
							you can try again!
						</p>
					</div>
					<div className="flex flex-col justify-center gap-1">
						<p className="text-tertiary text-lg font-bold">
							your score
						</p>
						<div className="flex items-center justify-center gap-2">
							<img src="/asteroid.png" alt="" className="h-5 w-5" />
							<p className="font-semibold">{score}</p>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<Button onClick={handleRetry}>try again</Button>
					</div>
					<div className="flex items-center justify-center">
						<button
							className="text-blue-300 hover:text-violet-300 cursor-pointer hover:underline"
							onClick={handleHowTo}
						>
							How to play?
						</button>
					</div>
				</div>
			) : (
				<div className="flex flex-col gap-6">
					<div className="flex flex-col items-center justify-center gap-2">
						<h2 className="font-display text-3xl">
							protect the{' '}
							<span className="text-tertiary">code</span>
						</h2>
						<p className="font-body max-w-80">
							Our code is on a server threatened by asteroids and
							our duty is to protect it.
						</p>
					</div>
					<div className="flex max-w-[450px] flex-col gap-2 rounded-lg border-2 border-white p-4 text-start">
						<div className="grid grid-cols-[1.75rem_1fr] items-center gap-4">
							<img
								src="/keyboard.svg"
								alt=""
								width={28}
								height={28}
								className="justify-self-center"
							/>
							Control the ship using W (up), A (left), S (down),
							and D (right)
						</div>
						<div className="grid grid-cols-[1.75rem_1fr] items-center gap-4">
							<img
								src="/space.svg"
								alt=""
								width={29}
								height={11}
								className="justify-self-center"
							/>
							Space to shoot, Escape to pause or resume
						</div>
						<div className="grid grid-cols-[1.75rem_1fr] items-center gap-4">
							<img
								src="/heart.svg"
								alt=""
								width={18}
								height={16}
								className="justify-self-center"
							/>
							You have 3 lives.
						</div>
						<div className="grid grid-cols-[1.75rem_1fr] items-center gap-4">
							<img
								src="/retry.svg"
								alt=""
								width={18}
								height={18}
								className="justify-self-center"
							/>
							You lose if the server is hit or the ship explodes
							all 3 times.
						</div>
					</div>
					<div className="flex flex-col items-center gap-2">
						<Button
							ref={startButton}
							disabled={loading}
							onClick={handleStart}
						>
							{loading ? 'Loading game…' : 'Play Now'}
						</Button>
						{loadFailed && (
							<p role="alert">
								Couldn’t load the game. Please try again.
							</p>
						)}
					</div>
				</div>
			)}
		</div>
	)
}

export default GameInstructions
