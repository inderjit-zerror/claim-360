import Button from "@/components/common/Button";
import OrbSection from "@/components/common/OrbSection";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import styles from "./aboutHero.module.css";

/**
 * About page hero. The same live 3D glass sphere as the home page's services
 * section sits in the middle of the screen; the tag and heading are top
 * left, a hairline runs across, and the paragraph and button sit below it on
 * the right.
 *
 * Its words come in by themselves as the page opens (`rise` and `wordsNow`
 * in reveal.module.css), without waiting for any script.
 */
const AboutHero = ({ hero }) => (
  <OrbSection aria-labelledby="about-heading" className={`${styles.hero} font-sans`} radius={hero.sphere} eager>
    <div className="relative z-10 px-[1.25rem] pb-[5rem] pt-[8.5rem] lg:pb-[6rem] lg:pl-[4.3rem] lg:pr-[3.9rem] lg:pt-[11.55rem]">
      <SectionTag tone="dark" now>
        {hero.tag}
      </SectionTag>
      <h1 id="about-heading" className={`${reveal.wordsNow} mt-[1.18rem] text-balance text-[2.35rem] font-medium leading-[1.13] tracking-[-0.02em] lg:text-[3.333rem]`}>
        <RevealWords lines={hero.lines} />
      </h1>

      <div aria-hidden className={`${reveal.rise} mt-[2.5rem] h-px bg-white/[0.11] lg:mt-[3.96rem]`} style={{ "--delay": "0.25s" }} />

      <div className={`${reveal.rise} mt-[2.5rem] max-w-[29.3rem] lg:ml-[68%] lg:mt-[4.32rem]`} style={{ "--delay": "0.4s" }}>
        <p className="text-[1.15rem] leading-[1.5] text-[#a9b3c6] lg:text-[1.22rem]">{hero.text}</p>
        <Button href={hero.cta.href} variant="gold" className="mt-[1.56rem]">
          {hero.cta.label}
        </Button>
      </div>
    </div>
  </OrbSection>
);

export default AboutHero;
