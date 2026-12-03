import LineIcon from "@/components/home/shared/LineIcon";
import RevealSection from "@/components/home/shared/RevealSection";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";

/**
 * "Our purpose": the tag and heading centred, then two cream cards side by
 * side, each with an icon, a small gold label, a statement and a paragraph.
 *
 * It carries on the white panel of the section above and closes it with
 * rounded bottom corners; the dark services section is tucked underneath.
 */
const Purpose = ({ purpose }) => {
  return (
    <RevealSection id="our-purpose" aria-labelledby="purpose-heading" className="relative z-10 font-sans text-navy">
      <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[4.5rem] pt-[2.5rem] lg:px-[4.1rem] lg:pb-[6.93rem] lg:pt-[5.6rem]">
        <div className="text-center">
          <SectionTag>{purpose.tag}</SectionTag>
          <h2 id="purpose-heading" data-reveal="" className="mt-[1.2rem] text-balance text-[2.1rem] font-medium leading-[1.12] tracking-[-0.02em] lg:text-[3.333rem]">
            <RevealWords lines={purpose.lines} />
          </h2>
        </div>

        <ul className="mt-[2.5rem] grid gap-[1rem] lg:mt-[4.05rem] lg:grid-cols-2 lg:gap-[1.67rem]">
          {purpose.cards.map((card, index) => (
            <li
              key={card.id}
              data-reveal=""
              className={`${reveal.reveal} rounded-[1.25rem] border border-[#edeff3] bg-[#faf8f3] px-[1.6rem] pb-[2.2rem] pt-[2.2rem] lg:px-[3.4rem] lg:pb-[3.87rem] lg:pt-[3.9rem]`}
              style={{ "--delay": `${index * 0.12}s` }}
            >
              {/* nudged left so the drawing, not its empty margin, lines up with the text */}
              <LineIcon name={card.icon} strokeWidth={1.25} className="-ml-[0.13rem] size-[2.6rem] text-gold lg:size-[2.92rem]" />
              <p className="mt-[1.5rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.09em] text-gold lg:mt-[1.87rem]">{card.label}</p>
              <h3 className="mt-[1.4rem] max-w-[36rem] text-[1.6rem] font-medium leading-[1.28] lg:mt-[1.97rem] lg:text-[2.153rem]">{card.title}</h3>
              <p className="mt-[1.1rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:mt-[1.73rem] lg:text-[1.22rem]" style={{ maxWidth: card.textWidth }}>
                {card.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
};

export default Purpose;
