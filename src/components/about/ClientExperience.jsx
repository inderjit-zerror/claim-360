"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { RiAddLine, RiArrowRightLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import { isRemote, unsplashLoader } from "@/components/home/shared/images";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import useReveal from "@/components/home/shared/useReveal";
import reveal from "@/components/home/shared/reveal.module.css";
import styles from "./clientExperience.module.css";

/**
 * "Client experience": the tag and heading on the left, a few words and a
 * button on the right, then a row of picture cards. One card is open, wide,
 * with its title and text; the others are narrow strips with a plus. Pointing
 * at a closed card with the mouse, tapping it, or reaching its plus with the
 * keyboard opens it and closes the one that was open. On phones the cards
 * are stacked and open downwards.
 *
 * The whole section is one screen: full width and 100vh tall.
 *
 * It is part of the white panel that starts with "Our journey" above and
 * ends with "Our team" below.
 */
const ClientExperience = ({ experience }) => {
  const rootRef = useRef(null);
  const rowRef = useRef(null);
  // which card is open
  const [active, setActive] = useState(0);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  // On phones the cards are stacked, and each picture is as tall as an open
  // card, which depends on the height the screen leaves the row. The style
  // sheet cannot read that height by itself, so it is handed over here. (The
  // container unit `cqh` would be the obvious way, but it reads 0 here: the
  // section may grow past one screen, so the row's height is not a fixed one.)
  useEffect(() => {
    const row = rowRef.current;
    const observer = new ResizeObserver(([entry]) => {
      row.style.setProperty("--row-height", `${entry.contentRect.height}px`);
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={rootRef} id="client-experience" aria-labelledby="experience-heading" className="relative z-10 font-sans text-navy">
      {/* exactly one screen tall: the heading takes what it needs and the
          cards fill the rest (on a short phone, or a very short window, it
          may run a little longer: see the row's min-height) */}
      <div className="flex min-h-svh flex-col bg-white px-[1.25rem] pb-[2.6rem] pt-[2.5rem] lg:h-screen lg:min-h-[42rem] lg:px-[4.1rem] lg:pb-[3rem] lg:pt-[4rem]">
        <div className="shrink-0 lg:flex lg:items-end lg:justify-between">
          <div>
            <SectionTag>{experience.tag}</SectionTag>
            <h2 id="experience-heading" data-reveal="" className="mt-[0.96rem] text-balance text-[2.1rem] font-medium leading-[1.16] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={experience.lines} />
            </h2>
          </div>

          <div data-reveal="" className={`${reveal.reveal} mt-[1.4rem] lg:mt-0 lg:w-[35.4%] lg:pb-[0.38rem]`} style={{ "--delay": "0.2s" }}>
            <p className="max-w-[33rem] text-[1.15rem] leading-[1.42] text-[#4a5468] lg:text-[1.215rem]">{experience.text}</p>
            <Button href={experience.cta.href} variant="navy" className="mt-[1.5rem] gap-[0.8rem] px-[2.25rem]! lg:mt-[1.85rem]">
              {experience.cta.label}
              <RiArrowRightLine aria-hidden className="size-[1.2rem]" />
            </Button>
          </div>
        </div>

        <ul ref={rowRef} data-reveal="" className={`${reveal.reveal} ${styles.row} mt-[2rem] lg:mt-[2.8rem]`} style={{ "--delay": "0.1s" }}>
          {experience.stories.map((story, index) => {
            const open = index === active;
            const [across, down] = story.image.focus ?? [0.5, 0.5];
            return (
              <li
                key={story.id}
                data-active={open}
                className={styles.card}
                style={{ "--fx": across, "--fy": down }}
                // a mouse opens a card by pointing at it; a finger by tapping
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onClick={() => setActive(index)}
              >
                <div className={styles.photo}>
                  <Image
                    src={story.image.src}
                    alt={story.image.alt}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    loader={isRemote(story.image.src) ? unsplashLoader : undefined}
                    className="object-cover"
                    style={{ objectPosition: `${across * 100}% ${down * 100}%` }}
                  />
                </div>
                <div aria-hidden className={styles.shade} />

                <div className={styles.caption}>
                  <h3 className={`${styles.title} text-[1.3rem] font-medium leading-[1.25] lg:text-[1.667rem]`}>{story.title}</h3>
                  <div className={styles.more}>
                    <div>
                      <p className="max-w-[34.5rem] pt-[0.6rem] text-[1.08rem] leading-[1.41] text-white/90 lg:pt-[0.93rem] lg:text-[1.215rem]">{story.text}</p>
                    </div>
                  </div>
                </div>

                {/* also how the keyboard opens a card: focus it, or press it */}
                <button type="button" aria-expanded={open} aria-label={story.title} onFocus={() => setActive(index)} className={styles.plus}>
                  <RiAddLine aria-hidden className="size-[1.25rem]" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default ClientExperience;
