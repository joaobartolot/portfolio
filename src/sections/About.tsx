import Blob from '../assets/blobs/blob2.svg?react';
import BlobTwo from '../assets/blobs/blob3.svg?react';
import ArrowMagicMD from '../assets/images/arrow-magic-md.svg?react';
import ArrowMagic from '../assets/images/arrow-magic.svg?react';
import AnimatedSectionTitle from '../components/AnimatedSectionTitle';
import DownloadCV from '../components/DownloadCV';

const About = () => {
	return (
		<section
			id="about"
			className="relative flex flex-col justify-center items-center w-full py-16 overflow-visible"
			data-section
		>
			<AnimatedSectionTitle
				word="About"
				className="font-display text-2xl md:text-3xl"
			/>
			<div className="flex flex-col md:flex-row justify-center items-center my-12 space-y-4 md:space-x-16 max-w-60 md:max-w-max">
				<div className="relative ">
					<div className="border-4 max-w-60 md:max-w-80 aspect-square border-secondary rounded-2xl overflow-hidden">
						<img
							src="about.webp"
							alt="João Bartolot performing a card trick"
							className="w-full h-full object-cover"
						/>
					</div>

					<div className="mt-2 md:mt-0 md:absolute md:left-0 lg:left-[70%] md:bottom-0 md:translate-y-[110%] md:-translate-x-1/2 lg:-translate-x-[115%] md:scale-150 md:-z-10">
						<div className="relative">
							<ArrowMagic
								aria-hidden="true"
								className="hidden md:block md:max-h-[200px] lg:hidden"
							/>
							<ArrowMagicMD
								aria-hidden="true"
								className="hidden lg:block lg:scale-[60%]"
							/>
							<div className="text-xs font-light md:absolute md:min-w-[100px] md:-bottom-8 lg:bottom-2 md:left-0 md:translate-x-[20%] lg:translate-x-[85%] md:scale-[65%] lg:scale-[90%] md:-rotate-[30deg] lg:-rotate-[50deg]">
								Yes, I do magic
								<br className="hidden md:block" /> in my spare time.
							</div>
						</div>
					</div>
				</div>
				<div className="flex flex-col justify-between items-center md:items-start text-center md:text-start space-y-4 md:space-y-0">
					<div className="text-2xl md:text-3xl font-bold">
						HI THERE,
						<br />
						I’M JOÃO BARTOLOT
					</div>
					<div className="font-light w-full text-2xl md:text-3xl text-secondary">
						A full-stack developer
					</div>
					<div className="max-w-xs">
						I am passionate about turning ideas into digital
						realities.
						<br />I focus on creating web and mobile applications
						that truly resonate with users, combining intuitive
						design with smooth functionality. Let's work together to
						create something unique.
					</div>
				</div>
			</div>
			<DownloadCV />

			<Blob aria-hidden="true" className="absolute top-0 left-0 -translate-x-2/3 md:-translate-x-1/2 w-3xl text-secondary/25 -z-20 blur-xl" />
			<BlobTwo aria-hidden="true" className="absolute bottom-0 right-0 translate-x-2/3 w-sm md:w-xl rotate-45 aspect-square text-tertiary/25 -z-20 blur-xl" />

			<div className="absolute bottom-0 right-6 md:right-10 lg:right-12 xl:right-[50%] translate-y-full xl:translate-x-[200%] rotate-[20deg]">
				<img
					src="sticker.png"
					alt=""
					className="w-28 sm:w-[180px] md:w-[200px] lg:w-[300px]"
				/>
			</div>
		</section>
	);
};

export default About;
