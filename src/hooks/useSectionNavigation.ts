import { useEffect } from 'react'
import { getActiveSection } from './useActiveSection'

export function navigateToSection(id: string, field?: HTMLElement | null) {
	const section = document.getElementById(id)
	if (!section) return

	const hash = `#${id}`
	if (window.location.hash !== hash) {
		window.history.pushState(null, '', hash)
	}
	if (field) {
		field.focus({ preventScroll: true })
		field.scrollIntoView({ behavior: 'instant', block: 'center' })
	} else {
		section.scrollIntoView()
	}
}

export default function useSectionNavigation() {
	useEffect(() => {
		const previousRestoration = window.history.scrollRestoration
		window.history.scrollRestoration = 'manual'

		const restoreSection = () => {
			const id = window.location.hash.slice(1) || 'hero'
			const section = document.getElementById(id)
			if (section?.hasAttribute('data-section')) {
				section.scrollIntoView({ behavior: 'instant' })
			}
		}

		const sections = document.querySelectorAll<HTMLElement>('[data-section]')
		let scrollTimer: number
		const updateCurrentSection = () => {
			const id = getActiveSection(sections)
			if (!id || (!window.location.hash && id === 'hero')) return
			const hash = `#${id}`
			if (window.location.hash !== hash) {
				window.history.replaceState(null, '', hash)
			}
		}

		const handleScroll = () => {
			window.clearTimeout(scrollTimer)
			const hash = window.location.hash
			scrollTimer = window.setTimeout(() => {
				if (window.location.hash === hash) updateCurrentSection()
			}, 150)
		}

		if (window.location.hash) restoreSection()
		window.addEventListener('popstate', restoreSection)
		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => {
			window.clearTimeout(scrollTimer)
			window.history.scrollRestoration = previousRestoration
			window.removeEventListener('popstate', restoreSection)
			window.removeEventListener('scroll', handleScroll)
		}
	}, [])
}
