import Image from "next/image";
import Button from "@/components/common/Button";
import ServiceIcon from "@/components/home/services/ServiceIcon";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import styles from "./servicesHero.module.css";

// slightly smaller on phones so both buttons fit on one row
const PHONE_BUTTON = "max-lg:h-[3.4rem] max-lg:px-[1.2rem] max-lg:text-[1.1rem]";

/**
 * Services page hero, on white: the tag, heading, a few words and two
 * buttons on the left; on the right a picture with a glass tile and an icon
 * in the middle of it. On phones the picture goes under the words.
 *
 * Everything comes in by itself as the page opens (`rise` and `wordsNow` in
 * reveal.module.css, and servicesHero.module.css for the picture), without
 * waiting for any script, and the picture is fetched ahead of the others.
 *
 * The site header lies over the top of it (see OVER_LIGHT in Header.jsx),
 * which is why the panel starts with so much padding. The panel ends with
 * rounded bottom corners and whatever comes next is tucked underneath.
 */
const ServicesHero = ({ hero }) => (
  <section aria-labelledby="services-heading" className="relative z-10 font-sans text-navy">
    <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[3rem] pt-[7.4rem] lg:grid lg:grid-cols-[1fr_48.8%] lg:items-center lg:pb-[6.85rem] lg:pl-[4rem] lg:pr-[3.9rem] lg:pt-[10.23rem]">
      <div>
        <SectionTag now>{hero.tag}</SectionTag>
        <h1 id="services-heading" className={`${reveal.wordsNow} mt-[0.9rem] text-balance text-[2.35rem] font-medium leading-[1.14] tracking-[-0.02em] lg:mt-[0.78rem] lg:text-[3.333rem]`}>
          <RevealWords lines={hero.lines} />
        </h1>

        <div className={reveal.rise} style={{ "--delay": "0.35s" }}>
          <p className="mt-[1.1rem] max-w-[37.8rem] text-[1.15rem] leading-[1.48] text-[#4a5468] lg:mt-[1.08rem] lg:text-[1.215rem]">{hero.text}</p>
          <div className="mt-[1.9rem] flex flex-wrap gap-[0.74rem] lg:mt-[2.76rem]">
            <Button href={hero.primary.href} variant="gold" className={PHONE_BUTTON}>
              {hero.primary.label}
            </Button>
            <Button href={hero.secondary.href} variant="outline" className={PHONE_BUTTON}>
              {hero.secondary.label}
            </Button>
          </div>
        </div>
      </div>

      {/* the picture is decoration, so it has no description */}
      <div className={`${reveal.rise} ${styles.art} relative mt-[2.6rem] aspect-[423/333] overflow-hidden rounded-[0.83rem] bg-[#0b2a5c] lg:mt-0`} style={{ "--delay": "0.15s" }}>
        <Image src={hero.image} alt="" fill preload sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" />
        <div aria-hidden className={styles.tile}>
          <ServiceIcon name={hero.icon} className="w-[74%]" />
        </div>
      </div>
    </div>
  </section>
);

export default ServicesHero;
