import { twJoin } from 'tailwind-merge'
import { Experience } from '../types/experience'
import TimelineItem from './TimelineItem'

const experiences: Experience[] = [
	{
		period: 'Aug 2025 – Present',
		company: 'Altice Labs',
		location: 'Portugal',
		role: 'Software Engineer',
		description: `I use Java and Quarkus to develop features for an Auto Configuration Server (ACS)
		and device management. I work with the User Services Platform (USP) and
		CPE WAN Management Protocol (CWMP).`,
		icon: '/altice-labs.png',
	},
	{
		period: 'Apr 2022 – Nov 2024',
		company: 'Calindra',
		location: 'Rio de Janeiro, BR',
		role: 'Software Engineer',
		description: `At Calindra, I had the opportunity to make a significant impact on various full-stack projects, 
		working on both backend and frontend areas. I contributed to building cloud infrastructure solutions, developing 
		features that enhance efficiency and user experience.`,
		icon: '/calindra.jpg',
	},
	{
		period: 'Oct 2019 – Jul 2021',
		company: 'Trinks',
		location: 'Rio de Janeiro, BR',
		role: 'Software Engineer',
		description: `At Trinks, I worked as a full-stack developer, contributing to both the existing website and a 
		project to transform our salon management system into a hybrid mobile app. My role spanned frontend and backend 
		development, as well as working with relational databases.`,
		icon: '/trinks.jpg',
	},
]

const Timeline: React.FC = () => {
	return (
		<div className="block w-full py-6 pl-8 text-white md:px-10">
			<div
				className={twJoin(
					'flex w-full flex-col space-y-12 border-l-2 border-dashed border-white py-12 md:flex-row',
					'md:space-y-0 md:border-b-2 md:border-l-0 md:py-0'
				)}
			>
				{experiences.map(exp => (
					<TimelineItem key={exp.company} experience={exp} />
				))}
			</div>
		</div>
	)
}

export default Timeline
