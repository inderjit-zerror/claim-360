"use client";

import { useRef } from "react";
import Image from "next/image";
import LineIcon from "../shared/LineIcon";
import RevealWords from "../shared/RevealWords";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";

/**
 * "Who we help": the tag, heading and paragraph at the top of the left
 * column, a list of the people we work with at its foot, and a tall picture
 * on the right. The left column is as tall as the picture, which is what
 * pushes the list down to the bottom.
 */
const AudienceSection = ({ heading, list, image }) => {
  const rootRef = useRef(null);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  return (
    <section ref={rootRef} id="who-we-help" aria-labelledby="who-heading" className="relative z-10 bg-white font-sans text-navy">
      <div className="grid gap-[3rem] px-[1.25rem] pb-[4.5rem] pt-[1rem] lg:grid-cols-[1fr_47%] lg:gap-0 lg:px-[4.1rem] lg:pb-[4.65rem] lg:pt-[5.3rem]">
        <div className="flex flex-col justify-between gap-[3rem] lg:pb-[1.79rem] lg:pt-[3.25rem]">
          <div className="max-w-[37.9rem]">
            <p
              data-reveal=""
              className={`${reveal.reveal} inline-flex h-[1.9rem] items-center gap-[0.55rem] rounded-[0.35rem] bg-[#f6f1e2] px-[0.95rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.08em]`}
            >
              <span aria-hidden className="size-[0.4rem] rounded-full bg-gold" />
              {heading.tag}
            </p>
            <h2 id="who-heading" data-reveal="" className="mt-[1.33rem] text-[2.35rem] font-medium leading-[1.1] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={heading.lines} />
            </h2>
            <p data-reveal="" className={`${reveal.reveal} mt-[1.05rem] max-w-[37.82rem] text-[1.15rem] leading-[1.45] text-[#4a5468] lg:text-[1.25rem]`} style={{ "--delay": "0.2s" }}>
              {heading.text}
            </p>
          </div>

          <ul className="max-w-[37.9rem]">
            {list.map((item, index) => (
              <li
                key={item.id}
                data-reveal=""
                className={`${reveal.reveal} flex items-center gap-[0.91rem] border-b border-[#edeff3] py-[1.2rem] text-[1.2rem] leading-[1.4] text-[#4a5468] last:border-b-0 lg:py-[1.35rem] lg:text-[1.389rem]`}
                style={{ "--delay": `${index * 0.08}s` }}
              >
                <LineIcon name={item.icon} className="size-[1.7rem] shrink-0 text-gold" />
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal="" className={`${reveal.reveal} relative aspect-[392/430] w-full overflow-hidden rounded-[1.25rem] bg-[#0b1428] lg:max-w-[48rem] lg:justify-self-end`}>
          {image ? <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 47vw, 100vw" className="object-cover" /> : null}
        </div>
      </div>
    </section>
  );
};

export default AudienceSection;
