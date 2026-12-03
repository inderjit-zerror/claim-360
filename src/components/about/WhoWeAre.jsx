import Image from "next/image";
import RevealSection from "@/components/home/shared/RevealSection";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";

/**
 * "Who we are": a white panel that slides up over the dark hero.
 *
 * On a laptop it is two columns: the tag at the top of the left one and the
 * picture at its foot, the heading, two paragraphs and a table of numbers on
 * the right. The picture's bottom edge lines up with the last line of the
 * table. On a phone everything stacks: tag, heading, paragraphs, picture,
 * numbers.
 */
const WhoWeAre = ({ intro }) => {
  return (
    <RevealSection id="who-we-are" aria-labelledby="who-we-are-heading" className="relative z-10 -mt-[1.6rem] rounded-t-[1.6rem] bg-white font-sans text-navy">
      <div className="grid px-[1.25rem] pb-[2.5rem] pt-[4.5rem] lg:grid-cols-[1fr_45.3%] lg:grid-rows-[auto_1fr_auto] lg:px-[4.1rem] lg:pb-[5.5rem] lg:pt-[6.88rem]">
        <div className="lg:col-start-1 lg:row-start-1">
          <SectionTag>{intro.tag}</SectionTag>
        </div>

        <div className="mt-[1.3rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <h2 id="who-we-are-heading" data-reveal="" className="text-balance text-[2.1rem] font-medium leading-[1.12] tracking-[-0.02em] lg:text-[3.333rem]">
            <RevealWords lines={intro.lines} />
          </h2>
          {intro.paragraphs.map((text, index) => (
            <p
              key={index}
              data-reveal=""
              className={`${reveal.reveal} max-w-[41.32rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.22rem] ${index === 0 ? "mt-[1.4rem] lg:mt-[2.25rem]" : "mt-[1.1rem]"}`}
              style={{ "--delay": `${0.2 + index * 0.1}s` }}
            >
              {text}
            </p>
          ))}
        </div>

        <div
          data-reveal=""
          className={`${reveal.reveal} relative mt-[2.5rem] aspect-[359/263] w-full overflow-hidden rounded-[1.05rem] bg-[#e9ecf1] lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:mt-0 lg:w-[83.3%] lg:max-w-[46rem] lg:self-end`}
        >
          <Image src={intro.image.src} alt={intro.image.alt} fill sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" />
        </div>

        {/* one row per number, a hairline above each and one under the last */}
        <ul className="mt-[2.5rem] lg:col-start-2 lg:row-start-3 lg:mt-[3.16rem]">
          {intro.stats.map((stat, index) => (
            <li
              key={stat.id}
              data-reveal=""
              className={`${reveal.reveal} flex h-[4.6rem] items-center border-t border-[#edeff3] last:border-b lg:h-[5.01rem]`}
              style={{ "--delay": `${index * 0.08}s` }}
            >
              <span className="w-[38%] shrink-0 text-[1.9rem] font-medium leading-none tracking-[-0.02em] lg:w-[33%] lg:text-[2.222rem]">{stat.value}</span>
              <span className="text-[1.05rem] leading-[1.3] text-[#4a5468] lg:text-[1.11rem]">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
};

export default WhoWeAre;
