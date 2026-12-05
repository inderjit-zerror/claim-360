import { RiMailLine, RiPhoneLine } from "@remixicon/react";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import ConsultationForm from "./ConsultationForm";

const ICONS = { phone: RiPhoneLine, mail: RiMailLine };

/**
 * The contact page: one dark screen with the tag, the heading and "Reach us
 * directly" on the left, and the consultation form on a white card on the
 * right. On a phone they stack: heading, form, then the phone number and
 * email address.
 *
 * It has no background of its own. The 3D ribbon scene behind it is the
 * footer's, which on this page is pinned behind the whole page (see
 * BEHIND_PAGE in common/Footer.jsx), so the form and the footer share one
 * backdrop and the page reads as a single dark sheet.
 *
 * The site header lies over the top of it (see OVER_HERO in Header.jsx), and
 * everything comes in by itself as the page opens (`rise` and `wordsNow` in
 * reveal.module.css).
 */
const ContactHero = ({ hero, direct, form }) => (
  <section aria-labelledby="contact-heading" className="relative z-10 font-sans text-white">
    <div className="flex min-h-svh flex-col justify-center px-[1.25rem] pb-[4rem] pt-[7.4rem] lg:pb-[8.86rem] lg:pl-[3.28rem] lg:pr-[3.7rem] lg:pt-[10.25rem]">
      <div className="flex flex-col gap-y-[2.4rem] lg:flex-row lg:justify-between lg:gap-x-[3rem]">
        {/* On a laptop this is the left column: the heading level with the top
            of the card's words, the contact details level with their foot. On
            a phone the column is taken away (`contents`), so its two halves
            can sit either side of the form. */}
        <div className="contents lg:flex lg:flex-col lg:justify-between lg:py-[3.67rem]">
          <div className="order-1">
            <SectionTag tone="dark" now>
              {hero.tag}
            </SectionTag>
            <h1 id="contact-heading" className={`${reveal.wordsNow} mt-[0.9rem] text-[2.35rem] font-medium leading-[1.17] tracking-[-0.02em] lg:mt-[0.95rem] lg:text-[3.333rem]`}>
              <RevealWords lines={hero.lines} />
            </h1>
          </div>

          <div className={`${reveal.rise} order-3`} style={{ "--delay": "0.45s" }}>
            <h2 className="text-[1.45rem] leading-[1.2] lg:text-[1.667rem]">{direct.title}</h2>
            <ul className="mt-[1.5rem] flex flex-col gap-[1.4rem] lg:mt-[2.2rem] lg:gap-[1.77rem]">
              {direct.items.map((item) => {
                const Icon = ICONS[item.icon] ?? RiPhoneLine;
                return (
                  <li key={item.id}>
                    <a href={item.href} className="group inline-flex items-center gap-[1.08rem] rounded-[0.5rem] outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#08101f]">
                      <span className="flex size-[3.42rem] shrink-0 items-center justify-center rounded-full bg-[#1c305e] transition-colors duration-200 group-hover:bg-gold group-hover:text-navy">
                        <Icon aria-hidden className="size-[1.5rem]" />
                      </span>
                      <span>
                        <span className="block text-[1.08rem] leading-[1.2] text-[#8c96a8]">{item.label}</span>
                        <span className="mt-[0.5rem] block text-[1.32rem] leading-[1.2] transition-colors duration-200 group-hover:text-gold">{item.value}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className={`${reveal.rise} order-2 rounded-[1.4rem] bg-white px-[1.4rem] pb-[1.7rem] pt-[1.8rem] text-navy lg:w-[min(45.3vw,54rem)] lg:shrink-0 lg:px-[3.67rem] lg:pb-[3.65rem] lg:pt-[3.7rem]`} style={{ "--delay": "0.2s" }}>
          <ConsultationForm form={form} direct={direct} />
        </div>
      </div>
    </div>
  </section>
);

export default ContactHero;
