import Image from "next/image";
import LineIcon from "@/components/home/shared/LineIcon";
import RevealSection from "@/components/home/shared/RevealSection";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";

/**
 * "Who we help" on the Services page: a tall picture on the left; on the
 * right the tag, heading and paragraph at the top and the list of people we
 * work with at the foot. The right column is as tall as the picture, which is
 * what pushes the list down. On a phone the words come first, then the
 * picture. (The home page has the same section the other way round, see
 * home/audience/AudienceSection.jsx.)
 *
 * A white panel with rounded top corners, lying over the end of the dark
 * grid of services above. The FAQs follow on the same white, which is why
 * there is so little space under the picture: the rest of the gap is the
 * FAQ section's own top padding.
 */
const WhoWeHelp = ({ audience }) => {
  return (
    <RevealSection id="who-we-help" aria-labelledby="who-heading" className="relative z-10 -mt-[1.4rem] rounded-t-[1.4rem] bg-white font-sans text-navy">
      <div className="grid gap-[2.75rem] px-[1.25rem] pb-[1rem] pt-[3.8rem] lg:grid-cols-[47%_1fr] lg:gap-0 lg:pb-[2.34rem] lg:pl-[4rem] lg:pr-[4.1rem] lg:pt-[6.94rem]">
        <div className="flex flex-col justify-between gap-[2.5rem] lg:order-2 lg:w-full lg:max-w-[38.5rem] lg:justify-self-end lg:pb-[2.18rem] lg:pt-[3.44rem]">
          <div>
            <SectionTag>{audience.tag}</SectionTag>
            <h2 id="who-heading" data-reveal="" className="mt-[1.18rem] text-[2.35rem] font-medium leading-[1.12] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={audience.lines} />
            </h2>
            {/* the width is what makes the lines break on the same words as in the design */}
            <p data-reveal="" className={`${reveal.reveal} mt-[1rem] max-w-[37.82rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.25rem]`} style={{ "--delay": "0.2s" }}>
              {audience.text}
            </p>
          </div>

          <ul>
            {audience.list.map((item, index) => (
              <li
                key={item.id}
                data-reveal=""
                className={`${reveal.reveal} flex items-center gap-[0.9rem] border-b border-[#edeff3] py-[1.2rem] text-[1.2rem] leading-[1.4] text-[#4a5468] last:border-b-0 lg:py-[1.354rem] lg:text-[1.389rem]`}
                style={{ "--delay": `${index * 0.08}s` }}
              >
                <LineIcon name={item.icon} className="size-[1.7rem] shrink-0" />
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal="" className={`${reveal.reveal} relative aspect-[622/682] w-full overflow-hidden rounded-[1.25rem] bg-[#ece7df] lg:order-1 lg:max-w-[48rem]`}>
          <Image src={audience.image.src} alt={audience.image.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
      </div>
    </RevealSection>
  );
};

export default WhoWeHelp;
