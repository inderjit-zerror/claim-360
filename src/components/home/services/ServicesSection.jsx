"use client";

import { useEffect, useRef, useState } from "react";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import OrbSection from "@/components/common/OrbSection";
import RevealWords from "../shared/RevealWords";
import SectionTag from "../shared/SectionTag";
import reveal from "../shared/reveal.module.css";
import ServiceCard from "./ServiceCard";
import styles from "./services.module.css";

const ARROW =
  "flex size-[3.8rem] items-center justify-center rounded-full border border-white/[0.09] text-white outline-none transition-[background-color,border-color,opacity] duration-200 hover:border-white/20 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-40";

/**
 * Dark panel with the 3D glass sphere pinned behind it: a carousel of service
 * cards first, then whatever the page puts under it. The home page passes
 * `how`, the introduction to "How it works"; the About page passes its own
 * block as children (anything in it marked data-reveal fades in like the rest).
 * `backdrop` swaps the sphere for another 3D backdrop (see OrbSection.jsx).
 */
const ServicesSection = ({ heading, cta, services, how, backdrop, children }) => {
  const trackRef = useRef(null);
  const goalRef = useRef(null); // where the carousel is heading while it slides
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // keep the arrows in step with where the carousel is
  useEffect(() => {
    const track = trackRef.current;
    let frame = 0;
    let settle = 0;
    const measure = () => {
      frame = 0;
      const max = track.scrollWidth - track.clientWidth;
      setAtStart(track.scrollLeft <= 2);
      setAtEnd(track.scrollLeft >= max - 2);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onScroll = () => {
      schedule();
      // once the carousel has come to rest, the arrows count from where it is again
      clearTimeout(settle);
      settle = setTimeout(() => {
        goalRef.current = null;
      }, 160);
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  // Move the carousel by one card. Clicks made while it is still sliding add
  // up, so three quick clicks move three cards.
  const slide = (direction) => {
    const track = trackRef.current;
    const first = track.firstElementChild;
    if (!first) return;
    const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const max = track.scrollWidth - track.clientWidth;
    const from = goalRef.current ?? track.scrollLeft;
    const goal = Math.min(Math.max((Math.round(from / step) + direction) * step, 0), max);
    goalRef.current = goal;
    track.scrollTo({ left: goal, behavior: "smooth" });
  };

  return (
    // the shell pins the 3D sphere behind everything, fades in what is marked
    // data-reveal and, on a slow device, has the cards drop their frosted glass
    <OrbSection id="services" aria-labelledby="services-heading" className={`${styles.section} font-sans`} backdrop={backdrop}>
      <div className="relative z-10 pb-[4.2rem] pt-[4.5rem] lg:pt-[6.73rem]">
        {/* heading on the left, button and arrows on the right */}
        <div className="flex flex-col gap-[2rem] px-[var(--edge)] lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionTag tone="dark">{heading.tag}</SectionTag>
            <h2 id="services-heading" data-reveal="" className="mt-[0.87rem] text-[2.1rem] font-medium leading-[1.167] tracking-[-0.02em] lg:text-[2.778rem]">
              <RevealWords lines={heading.lines} />
            </h2>
          </div>

          <div data-reveal="" className={`${reveal.reveal} flex items-center`} style={{ "--delay": "0.15s" }}>
            <Button href={cta.href} variant="white">
              {cta.label}
            </Button>
            <button type="button" aria-label="Previous services" disabled={atStart} onClick={() => slide(-1)} className={`${ARROW} ml-auto lg:ml-[1.4rem]`}>
              <RiArrowLeftLine className="size-[1.25rem]" />
            </button>
            <button type="button" aria-label="More services" disabled={atEnd} onClick={() => slide(1)} className={`${ARROW} ml-[0.75rem]`}>
              <RiArrowRightLine className="size-[1.25rem]" />
            </button>
          </div>
        </div>

        {/* cards: swipe, scroll sideways or use the arrows */}
        <ul ref={trackRef} className={`${styles.track} mt-[2.5rem] lg:mt-[4.2rem]`}>
          {services.map((service, index) => (
            <li key={service.id} data-reveal="" className={`${reveal.reveal} ${styles.item}`} style={{ "--delay": `${Math.min(index, 3) * 0.08}s` }}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>

        {/* introduction to the steps that follow, centred over the sphere */}
        {how ? (
          <div className="mt-[8rem] flex flex-col items-center px-[var(--edge)] text-center lg:mt-[14rem]">
            <SectionTag tone="dark">{how.tag}</SectionTag>
            <h2 data-reveal="" className="mt-[1.2rem] text-[2.35rem] font-medium leading-[1.125] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={how.lines} />
            </h2>
            <p data-reveal="" className={`${reveal.reveal} mt-[1.25rem] max-w-[35.5rem] text-[1.15rem] leading-[1.6] text-[#aeb9ca] lg:text-[1.25rem]`} style={{ "--delay": "0.2s" }}>
              {how.text}
            </p>
            <span aria-hidden className={`${styles.dot} mt-[3.2rem] text-gold`} />
          </div>
        ) : null}

        {children}
      </div>
    </OrbSection>
  );
};

export default ServicesSection;
