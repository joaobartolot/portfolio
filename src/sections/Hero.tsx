import { useEffect, useRef, useState } from 'react'
import Blob from '../assets/blobs/blob1.svg?react'
import GameInstructions from '../components/GameInstructions'
import HeroTextEffect from '../components/HeroTextEffect'
import ScrollIndicator from '../components/ScrollIndicator'
import useMedia from '../hooks/useMedia'

function supportsWebGL() {
	try {
		const context = document.createElement('canvas').getContext('webgl2')
		if (!context || context.isContextLost()) return false

		context.getExtension('WEBGL_lose_context')?.loseContext()
		return true
	} catch {
		return false
	}
}

const Hero = () => {
	const { md } = useMedia()
	const [Game, setGame] = useState<
		typeof import('../components/Game').default | null
	>(null)
	const [loading, setLoading] = useState(false)
	const [loadFailed, setLoadFailed] = useState(false)
	const [gameAvailable, setGameAvailable] = useState(false)
	const [gameOver, setGameOver] = useState(false)
	const [score, setScore] = useState(0)
	const startButton = useRef<HTMLButtonElement>(null)
	const restoreStartFocus = useRef(false)

	const handleStart = () => {
		if (!supportsWebGL()) {
			setGameAvailable(false)
			return
		}

		setLoading(true)
		setLoadFailed(false)
		setGameOver(false)
		setScore(0)
	}

	useEffect(() => {
		if (!loading || !md) return

		let cancelled = false
		import('../components/Game')
			.then(({ default: Game }) => {
				if (!cancelled) setGame(() => Game)
			})
			.catch(() => {
				if (!cancelled) setLoadFailed(true)
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})

		return () => {
			cancelled = true
		}
	}, [loading, md])

	const handlePlayerDeath = () => {
		// When the player dies, unmount the Canvas.
		setGame(null)
		setGameOver(true)
	}

	const handleExit = () => {
		restoreStartFocus.current = true
		setGame(null)
		setGameOver(false)
	}

	useEffect(() => {
		if (!Game && restoreStartFocus.current) {
			startButton.current?.focus()
			restoreStartFocus.current = false
		}
	}, [Game])

	const handleScoreChange = (newScore: number) => {
		setScore(newScore)
	}

	useEffect(() => {
		setGameAvailable(md && supportsWebGL())
		if (!md) {
			setLoading(false)
			setGame(null)
		}
	}, [md])

	return (
		<section
			id="hero"
			className="relative flex h-screen w-full items-center justify-center overflow-visible"
			data-section
		>
			<div className="flex w-[80%] flex-col items-center justify-between md:flex-row md:space-y-0">
				<div
					className={`font-display flex w-full justify-center text-start text-5xl lg:text-7xl ${gameAvailable ? 'md:w-1/2' : ''}`}
				>
					<h1 className="h-[192px] w-[289px] lg:h-[288px] lg:w-[433px]">
						<span className="sr-only">
							João Bartolot, full-stack developer
						</span>
						<span aria-hidden="true">
							<HeroTextEffect />
						</span>
					</h1>
				</div>
				{gameAvailable && (
					<div className="hidden aspect-square w-64 touch-auto overflow-visible md:ml-4 md:block md:w-1/2 md:pb-12">
						{!Game && (
							<GameInstructions
								loading={loading}
								loadFailed={loadFailed}
								startButton={startButton}
								gameOver={gameOver}
								score={score}
								handleRetry={handleStart}
								handleHowTo={() => setGameOver(false)}
								handleStart={handleStart}
							/>
						)}
					</div>
				)}
			</div>
			{Game && (
				<Game
					onExit={handleExit}
					onScoreChange={handleScoreChange}
					onPlayerDeath={handlePlayerDeath}
				/>
			)}
			<ScrollIndicator className="absolute bottom-16 md:bottom-12" />
			<Blob aria-hidden="true" className="text-secondary/25 absolute top-0 right-0 -z-10 h-full w-full scale-150 blur-2xl md:w-[50%]" />
		</section>
	)
}

export default Hero
