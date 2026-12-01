"use client";

import { useRef } from "react";
import LineIcon from "../shared/LineIcon";
import RevealWords from "../shared/RevealWords";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";

/**
 * A white panel that slides up over the dark steps section: the tag on the
 * left, the heading and a short paragraph beside it, and three reasons in
 * outlined cards underneath.
 */
const WhySection = ({ heading, points }) => {
  const rootRef = useRef(null);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  return (
    <section ref={rootRef} id="why" aria-labelledby="why-heading" className="relative z-10 -mt-[1.4rem] rounded-t-[1.4rem] bg-white font-sans text-navy">
      <div className="px-[1.25rem] pb-[3.5rem] pt-[4.5rem] lg:px-[4.1rem] lg:pb-[4.3rem] lg:pt-[6.84rem]">
        {/* tag on the left, heading and paragraph on the right */}
        <div className="grid gap-[1.75rem] lg:grid-cols-[35fr_65fr] lg:gap-0">
          <div>
            <p
              data-reveal=""
              className={`${reveal.reveal} inline-flex h-[1.9rem] items-center gap-[0.55rem] rounded-[0.35rem] bg-[#f6f1e2] px-[0.95rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.08em]`}
            >
              <span aria-hidden className="size-[0.4rem] rounded-full bg-gold" />
              {heading.tag}
            </p>
          </div>
          <div>
            <h2 id="why-heading" data-reveal="" className="text-[2.35rem] font-medium leading-[1.167] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={heading.lines} />
            </h2>
            <p data-reveal="" className={`${reveal.reveal} mt-[1rem] max-w-[32.4rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.22rem]`} style={{ "--delay": "0.2s" }}>
              {heading.text}
            </p>
          </div>
        </div>

        <ul className="mt-[3rem] grid gap-[0.74rem] lg:mt-[3.92rem] lg:grid-cols-3">
          {points.map((point, index) => (
            <li
              key={point.id}
              data-reveal=""
              className={`${reveal.reveal} rounded-[0.7rem] border border-[#edeff3] px-[1.6rem] pb-[1.8rem] pt-[1.8rem] lg:px-[2.34rem] lg:pb-[2.1rem] lg:pt-[2.19rem]`}
              style={{ "--delay": `${index * 0.1}s` }}
            >
              {/* nudged left so the drawing, not its empty margin, lines up with the text */}
              <LineIcon name={point.icon} className="-ml-[0.2rem] size-[2.46rem] text-gold" />
              <h3 className="mt-[2rem] text-[1.5rem] font-medium leading-[1.25] tracking-[-0.01em] lg:mt-[2.27rem] lg:text-[1.667rem]">{point.title}</h3>
              <p className="mt-[0.92rem] max-w-[25.1rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.22rem]">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WhySection;
