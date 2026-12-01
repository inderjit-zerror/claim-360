import Button from "@/components/common/Button";
import styles from "./hero/hero.module.css";

// slightly smaller on phones so both buttons fit on one row
const PHONE_BUTTON = "max-lg:h-[3.4rem] max-lg:px-[1.2rem] max-lg:text-[1.1rem]";

// Each piece fades up in turn; --i sets its place in the queue.
const rise = (i) => ({ className: styles.rise, style: { "--i": i } });

/**
 * Text for the first screen of the hero: headline bottom left, intro and
 * buttons bottom right. Pass it to <Hero> as children.
 */
const HeroContent = () => {
  return (
    <div className="flex h-full flex-col justify-end gap-[2rem] px-[1.25rem] pb-[2.75rem] text-white lg:flex-row lg:items-end lg:justify-between lg:pb-[6.1rem] lg:pl-[3.5rem] lg:pr-[4rem]">
      <h1 className="text-[2.7rem] font-medium leading-[1.125] tracking-[-0.02em] sm:text-[3.4rem] lg:text-[length:min(calc(2.083vw_+_32px),88px)]">
        <span {...rise(0)}>Your forgotten</span>
        <span {...rise(1)}>
          <span className="text-gold">investments</span> deserve
        </span>
        <span {...rise(2)}>a second chance.</span>
      </h1>

      <div className="lg:w-[30.5rem] lg:shrink-0">
        <p {...rise(3)} className={`${styles.rise} text-[1.15rem] leading-[1.48] text-white/75 lg:text-[1.22rem]`}>
          Claim 360 helps investors, families and NRIs recover shares and dividends from IEPF, regularise old certificates and handle every document with expert guidance and transparent
          updates at each step.
        </p>
        <div {...rise(4)} className={`${styles.rise} mt-[2.08rem] flex flex-wrap gap-[1rem]`}>
          <Button href="/contact" variant="gold" className={PHONE_BUTTON}>
            Free Consultation
          </Button>
          <Button href="/services" variant="glass" className={PHONE_BUTTON}>
            Explore Services
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HeroContent;
