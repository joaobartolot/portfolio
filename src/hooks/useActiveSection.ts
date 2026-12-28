import { useEffect, useState } from 'react';

export function getActiveSection(sections: NodeListOf<HTMLElement>) {
	const root = document.documentElement;
	if (window.scrollY + window.innerHeight >= root.scrollHeight - 1) {
		return sections[sections.length - 1]?.id;
	}

	const middle = window.innerHeight / 2;
	for (const section of sections) {
		const { top, bottom } = section.getBoundingClientRect();
		if (top <= middle && bottom > middle) return section.id;
	}
}

const useActiveSection = () => {
	const [activeId, setActiveId] = useState<string | null>(null);

	useEffect(() => {
		const sections = document.querySelectorAll<HTMLElement>('[data-section]');
		let frame: number | undefined;
		const update = () => {
			frame = undefined;
			setActiveId(getActiveSection(sections) ?? null);
		};
		const scheduleUpdate = () => {
			if (frame === undefined) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate);
		const observer = new ResizeObserver(scheduleUpdate);
		sections.forEach(section => observer.observe(section));

		return () => {
			window.removeEventListener('scroll', scheduleUpdate);
			window.removeEventListener('resize', scheduleUpdate);
			observer.disconnect();
			if (frame !== undefined) cancelAnimationFrame(frame);
		};
	}, []);

	return activeId;
};

export default useActiveSection;
