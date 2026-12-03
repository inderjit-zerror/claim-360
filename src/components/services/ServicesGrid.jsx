import OrbSection from "@/components/common/OrbSection";
import ServiceCard from "@/components/home/services/ServiceCard";
import section from "@/components/home/services/services.module.css";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import styles from "./servicesGrid.module.css";

/**
 * "What we can do for you" on the Services page: a centred tag and heading,
 * then every service as a frosted-glass card, three in a row (two on
 * tablets, one on phones). The cards are the home page carousel's.
 *
 * Behind it all is the live 3D glass sphere, pinned to the screen while the
 * section scrolls past, the same one as behind the About page's hero. On a
 * slow device the cards drop their frosted glass (OrbSection marks the
 * section data-lite).
 *
 * The section is tucked under the rounded bottom of the white hero above,
 * and the white panel after it lies over its last 1.4rem (which is why the
 * space under the cards is that much taller).
 */
const ServicesGrid = ({ heading, services }) => (
  <OrbSection id="services" aria-labelledby="services-list-heading" className={`${section.section} font-sans`}>
    <div className={`${styles.sizes} relative z-10 px-[var(--edge)] pb-[5.4rem] pt-[4.5rem] lg:pb-[7.07rem] lg:pt-[6.9rem]`}>
      <div className="flex flex-col items-center text-center">
        <SectionTag tone="dark">{heading.tag}</SectionTag>
        <h2 id="services-list-heading" data-reveal="" className="mt-[0.75rem] text-[2.1rem] font-medium leading-[1.16] tracking-[-0.02em] lg:text-[2.85rem]">
          <RevealWords lines={heading.lines} />
        </h2>
      </div>

      <ul className={`${styles.grid} mt-[2.5rem] lg:mt-[4.44rem]`}>
        {services.map((service, index) => (
          // the cards of a row come in one after another (the fade itself is
          // in servicesGrid.module.css, on the card, not on this wrapper)
          <li key={service.id} data-reveal="" className={styles.cell} style={{ "--delay": `${(index % 3) * 0.08}s` }}>
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
    </div>
  </OrbSection>
);

export default ServicesGrid;
