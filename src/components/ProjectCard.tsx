type ProjectCardProps = {
	name: string
	image: string
	techStack: string[]
	link?: string
}

const ProjectCard = ({ name, image, techStack, link }: ProjectCardProps) => {
	return (
		<div className="flex flex-col max-w-2xs min-w-2xs h-[440px] w-fit rounded-2xl border border-secondary py-6">
			<div className="flex justify-start items-center px-6">
				<h3>{name}</h3>
			</div>
			<a href={link} target="_blank" rel="noopener noreferrer">
				<img
					src={image}
					alt={name}
					loading="lazy"
					width={640}
					height={640}
					className="w-96 aspect-square object-cover my-4"
				/>
			</a>
			<div className="text-start px-6">
				<span className="font-semibold">Tech used:</span>{' '}
				{techStack.join(', ')}
			</div>
		</div>
	)
}

export default ProjectCard
