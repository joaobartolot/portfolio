import { Canvas, useFrame } from '@react-three/fiber'
import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
} from 'react'
import * as THREE from 'three'
import HeartIcon from '../assets/icons/heart.svg?react'
import Button from './Button'
import Asteroid from './objects/Asteroid'
import Bullet from './objects/Bullet'
import Explosion from './objects/Explosion'
import PlayerShip from './objects/PlayerShip'

export type BulletData = {
	id: string
	position: [number, number, number]
	direction: THREE.Vector3
}

export type AsteroidData = {
	id: string
	difficulty: number
}

type GameProps = {
	onExit: () => void
	onScoreChange?: (score: number) => void
	onPlayerDeath?: () => void
}

const BULLET_RADIUS = 0.5 * 0.05 // half of BULLET_SIZE (0.05)
const MIN_ASTEROIDS = 10
const SHIP_SIZE = 0.4
const GAME_KEYS = [
	'arrowup',
	'arrowdown',
	'arrowleft',
	'arrowright',
	' ',
	'w',
	'a',
	's',
	'd',
]

// CollisionManager: handles bullet–asteroid collisions.
const CollisionManager = ({
	bulletRefs,
	asteroidRefs,
	removeBullet,
	removeAsteroid, // called for collision (score update)
}: {
	bulletRefs: React.MutableRefObject<Record<string, THREE.Mesh>>
	asteroidRefs: React.MutableRefObject<Record<string, THREE.Mesh>>
	removeBullet: (id: string) => void
	removeAsteroid: (id: string) => void
}) => {
	useFrame(() => {
		for (const bulletId of Object.keys(bulletRefs.current)) {
			const bulletMesh = bulletRefs.current[bulletId]
			if (!bulletMesh) continue
			const bulletPos = bulletMesh.position
			let collisionFound = false
			for (const asteroidId of Object.keys(asteroidRefs.current)) {
				if (collisionFound) break
				const asteroidMesh = asteroidRefs.current[asteroidId]
				if (!asteroidMesh) continue
				const asteroidRadius = asteroidMesh.scale.x / 2
				if (
					bulletPos.distanceTo(asteroidMesh.position) <
					BULLET_RADIUS + asteroidRadius
				) {
					removeBullet(bulletId)
					removeAsteroid(asteroidId) // asteroid hit by bullet → score increases
					collisionFound = true
				}
			}
			if (collisionFound) {
				delete bulletRefs.current[bulletId]
			}
		}
	})
	return null
}

// PlayerCollisionManager: checks collisions between the player and asteroids.
const PlayerCollisionManager = ({
	playerRef,
	asteroidRefs,
	onPlayerHit,
	invulnerable,
}: {
	playerRef: React.MutableRefObject<THREE.Mesh | null>
	asteroidRefs: React.MutableRefObject<Record<string, THREE.Mesh>>
	onPlayerHit: (asteroidId: string) => void
	invulnerable: boolean
}) => {
	useFrame(() => {
		if (!playerRef.current || invulnerable) return
		const playerPos = playerRef.current.position
		const playerRadius = SHIP_SIZE / 2
		for (const asteroidId of Object.keys(asteroidRefs.current)) {
			const asteroidMesh = asteroidRefs.current[asteroidId]
			if (!asteroidMesh) continue
			const asteroidRadius = asteroidMesh.scale.x / 2
			if (
				playerPos.distanceTo(asteroidMesh.position) <
				playerRadius + asteroidRadius
			) {
				onPlayerHit(asteroidId)
				break
			}
		}
	})
	return null
}

const GameTimers = ({
	onSpawn,
	invulnerable,
	onVulnerabilityEnd,
}: {
	onSpawn: () => void
	invulnerable: boolean
	onVulnerabilityEnd: () => void
}) => {
	const spawnTime = useRef(0)
	const protectionTime = useRef(0)

	useFrame((_, delta) => {
		spawnTime.current += delta
		if (spawnTime.current >= 1) {
			spawnTime.current -= 1
			onSpawn()
		}

		if (invulnerable) {
			protectionTime.current += delta
			if (protectionTime.current >= 1) {
				protectionTime.current = 0
				onVulnerabilityEnd()
			}
		}
	})
	return null
}

const Game = ({ onScoreChange, onPlayerDeath, onExit }: GameProps) => {
	const gameRef = useRef<HTMLDivElement>(null)
	const resumeButton = useRef<HTMLButtonElement>(null)
	const keysPressed = useRef(new Set<string>())
	const [paused, setPaused] = useState(false)
	const [bullets, setBullets] = useState<BulletData[]>([])
	const [asteroids, setAsteroids] = useState<AsteroidData[]>([])
	const [score, setScore] = useState(0)
	const [lives, setLives] = useState(3)
	const [invulnerable, setInvulnerable] = useState(false)
	const [explosions, setExplosions] = useState<
		{ id: string; position: [number, number, number] }[]
	>([])

	const pause = useCallback(() => {
		keysPressed.current.clear()
		setPaused(true)
	}, [])

	const togglePause = () => {
		if (paused) {
			setPaused(false)
			gameRef.current?.focus()
		} else {
			pause()
		}
	}

	useEffect(() => {
		if (paused && gameRef.current?.contains(document.activeElement)) {
			resumeButton.current?.focus({ preventScroll: true })
		}
	}, [paused])

	useEffect(() => {
		const game = gameRef.current!
		game.focus()
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) pause()
		})
		observer.observe(game)
		window.addEventListener('blur', pause)
		return () => {
			observer.disconnect()
			window.removeEventListener('blur', pause)
		}
	}, [pause])

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return
		if (event.key === 'Escape') {
			event.preventDefault()
			if (!event.repeat) togglePause()
			return
		}
		if (paused || event.target !== event.currentTarget) return

		const key = event.key.toLowerCase()
		if (!GAME_KEYS.includes(key)) return

		event.preventDefault()
		keysPressed.current.add(key)
	}

	// Notify parent about score changes.
	useEffect(() => {
		if (onScoreChange) onScoreChange(score)
	}, [score, onScoreChange])

	const bulletRefs = useRef<Record<string, THREE.Mesh>>({})
	const asteroidRefs = useRef<Record<string, THREE.Mesh>>({})
	const playerRef = useRef<THREE.Mesh | null>(null)

	const registerBulletRef = useCallback((id: string, ref: THREE.Mesh) => {
		bulletRefs.current[id] = ref
	}, [])
	const unregisterBulletRef = useCallback((id: string) => {
		delete bulletRefs.current[id]
	}, [])
	const registerAsteroidRef = useCallback((id: string, ref: THREE.Mesh) => {
		asteroidRefs.current[id] = ref
	}, [])
	const unregisterAsteroidRef = useCallback((id: string) => {
		delete asteroidRefs.current[id]
	}, [])

	const spawnBullet = useCallback(
		(position: [number, number, number], direction: THREE.Vector3) => {
			const id = Math.random().toString()
			setBullets(prev => [...prev, { id, position, direction }])
		},
		[]
	)

	// Difficulty: increases by one every 1000 points.
	const difficulty = 1 + score / 1000
	const spawnAsteroid = () => {
		const minimum = Math.floor(MIN_ASTEROIDS * (1 + (2 * score) / 100))
		if (asteroids.length >= minimum) return
		const asteroid = { id: Math.random().toString(), difficulty }
		setAsteroids(prev => [...prev, asteroid])
	}

	// Called when an asteroid is hit by a bullet.
	const removeAsteroidFromCollision = useCallback((id: string) => {
		const asteroidMesh = asteroidRefs.current[id]
		if (asteroidMesh) {
			const pos = asteroidMesh.position
			setExplosions(prev => [
				...prev,
				{
					id: Math.random().toString(),
					position: [pos.x, pos.y, pos.z],
				},
			])
		}
		setAsteroids(prev => prev.filter(a => a.id !== id))
		delete asteroidRefs.current[id]
		setScore(prev => prev + 1)
	}, [])

	// Called when an asteroid leaves the screen (no score update).
	const removeAsteroidFromLeaving = useCallback((id: string) => {
		setAsteroids(prev => prev.filter(a => a.id !== id))
		delete asteroidRefs.current[id]
	}, [])

	const removeBullet = useCallback((id: string) => {
		setBullets(prev => prev.filter(b => b.id !== id))
		delete bulletRefs.current[id]
	}, [])

	// Handle collision between player and asteroid.
	const handlePlayerHit = useCallback(
		(asteroidId: string) => {
			if (invulnerable) return
			setInvulnerable(true)
			setLives(prev => {
				if (prev > 1) {
					return prev - 1
				} else {
					if (onPlayerDeath) onPlayerDeath()
					return 0
				}
			})
			// Remove the asteroid without updating score.
			removeAsteroidFromLeaving(asteroidId)
		},
		[invulnerable, onPlayerDeath, removeAsteroidFromLeaving]
	)

	return (
		<div
			ref={gameRef}
			role="group"
			aria-label="Asteroid game"
			tabIndex={-1}
			className="absolute inset-0"
			onKeyDown={handleKeyDown}
			onKeyUp={event =>
				keysPressed.current.delete(event.key.toLowerCase())
			}
			onBlur={event => {
				keysPressed.current.clear()
				if (!event.currentTarget.contains(event.relatedTarget)) pause()
			}}
		>
			<Canvas
				className="h-full w-full"
				frameloop={paused ? 'never' : 'always'}
			>
				<GameTimers
					onSpawn={spawnAsteroid}
					invulnerable={invulnerable}
					onVulnerabilityEnd={() => setInvulnerable(false)}
				/>
				<PlayerShip
					keysPressed={keysPressed}
					onShoot={spawnBullet}
					onRegisterPlayerRef={(ref: THREE.Mesh) => {
						playerRef.current = ref
					}}
					invulnerable={invulnerable}
				/>
				{asteroids.map(asteroid => (
					<Asteroid
						key={asteroid.id}
						id={asteroid.id}
						difficulty={asteroid.difficulty}
						onRemove={() => removeAsteroidFromLeaving(asteroid.id)}
						registerAsteroidRef={(ref: THREE.Mesh) =>
							registerAsteroidRef(asteroid.id, ref)
						}
						unregisterAsteroidRef={() =>
							unregisterAsteroidRef(asteroid.id)
						}
					/>
				))}
				{bullets.map(bullet => (
					<Bullet
						key={bullet.id}
						id={bullet.id}
						position={bullet.position}
						direction={bullet.direction}
						onRemove={() => removeBullet(bullet.id)}
						registerBulletRef={(ref: THREE.Mesh) =>
							registerBulletRef(bullet.id, ref)
						}
						unregisterBulletRef={() =>
							unregisterBulletRef(bullet.id)
						}
					/>
				))}
				<CollisionManager
					bulletRefs={bulletRefs}
					asteroidRefs={asteroidRefs}
					removeBullet={removeBullet}
					removeAsteroid={removeAsteroidFromCollision}
				/>
				<PlayerCollisionManager
					playerRef={playerRef}
					asteroidRefs={asteroidRefs}
					onPlayerHit={handlePlayerHit}
					invulnerable={invulnerable}
				/>
				{explosions.map(exp => (
					<Explosion
						key={exp.id}
						position={exp.position}
						onComplete={() =>
							setExplosions(prev =>
								prev.filter(e => e.id !== exp.id)
							)
						}
					/>
				))}
			</Canvas>
			<div className="absolute right-[10%] bottom-24 rounded-lg border border-white py-2 text-white">
				<div className="flex items-center">
					<div className="flex items-center gap-2 border-r border-white px-4">
						<img
							src="/asteroid.png"
							alt=""
							className="w-6"
						/>
						<span>
							<span className="sr-only">Score: </span>
							{score}
						</span>
					</div>
					<div className="flex space-x-2 px-4">
						<span className="sr-only">Lives remaining: {lives}</span>
						{Array.from({ length: 3 }, (_, i) => (
							<HeartIcon
								aria-hidden="true"
								key={i}
								fill={i < lives ? 'red' : 'transparent'}
								width={24}
								height={24}
							/>
						))}
					</div>
				</div>
			</div>
			{paused && (
				<div
					role="dialog"
					aria-labelledby="pause-title"
					className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm"
				>
					<div className="flex flex-col items-center gap-6 rounded-2xl border border-white/30 bg-primary px-10 py-8">
						<h2 id="pause-title" className="font-display text-3xl">
							Game paused
						</h2>
						<div className="flex gap-3">
							<Button ref={resumeButton} onClick={togglePause}>
								Resume
							</Button>
							<Button
								className="border border-white/50 bg-transparent hover:bg-white/10"
								onClick={onExit}
							>
								Exit
							</Button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default Game
