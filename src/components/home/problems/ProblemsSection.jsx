"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";
import { RiAwardLine, RiGlobalLine, RiHandCoinLine, RiParentLine } from "@remixicon/react";
import { isRemote, unsplashLoader } from "../shared/images";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";
import styles from "./problems.module.css";

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
  certificate: RiAwardLine,
  dividends: RiHandCoinLine,
  family: RiParentLine,
  global: RiGlobalLine,
};

// Space kept above a card when the list on the left scrolls to it, in rem.
const SCROLL_OFFSET = 9;

/**
 * A white panel with rounded corners that slides up over the hero (and, at
 * its bottom edge, off the dark section that follows). The list on the left stays
 * pinned while the cards on the right scroll past it; the list highlights the
 * card being read, the bar under it fills with progress, and clicking a name
 * scrolls to that card.
 */
const ProblemsSection = ({ heading, items }) => {
  const rootRef = useRef(null);
  const cardsRef = useRef(null);
  const fillRef = useRef(null);
  const [active, setActive] = useState(0);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    const cards = Array.from(cardsRef.current.children);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const context = gsap.context(() => {
      // The card being read is the last one whose top has passed a line just
      // above the middle of the screen. Positions are measured when the
      // layout changes, so scrolling itself only does arithmetic.
      let tops = [];
      ScrollTrigger.create({
        trigger: cardsRef.current,
        start: "top bottom",
        end: "bottom top",
        onRefresh: () => {
          tops = cards.map((card) => card.getBoundingClientRect().top + window.scrollY);
        },
        onUpdate: () => {
          const line = window.scrollY + window.innerHeight * 0.45;
          let current = 0;
          for (let i = 1; i < tops.length; i++) {
            if (tops[i] <= line) current = i;
          }
          setActive(current);
        },
      });

      // the bar fills as the cards scroll by
      const setFill = gsap.quickSetter(fillRef.current, "scaleX");
      ScrollTrigger.create({
        trigger: cardsRef.current,
        start: "top 55%",
        end: "bottom bottom",
        onUpdate: (self) => setFill(Math.max(0.1, self.progress)),
      });

      // each picture drifts a little slower than its frame
      if (!calm) {
        gsap.utils.toArray("[data-drift]", root).forEach((layer) => {
          gsap.fromTo(layer, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: layer.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    }, root);

    return () => context.revert();
  }, []);

  const scrollToCard = (event, id) => {
    const card = document.getElementById(id);
    if (!card) return;
    event.preventDefault();
    const offset = -SCROLL_OFFSET * parseFloat(getComputedStyle(document.documentElement).fontSize);
    if (window.lenis) {
      window.lenis.scrollTo(card, { offset });
    } else {
      window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
    }
  };

  // heading words, numbered so they can come in one after another
  // (the gold accent word is number 0)
  const lines = heading.lines.map((line) => line.split(" "));
  const headingLines = lines.map((words, lineIndex) => {
    const first = 1 + lines.slice(0, lineIndex).reduce((count, previous) => count + previous.length, 0);
    return (
      <span key={lineIndex} className="lg:block">
        {lineIndex === 0 ? (
          <>
            <span className={`${reveal.word} text-gold`} style={{ "--i": 0 }}>
              {heading.accent}
            </span>{" "}
          </>
        ) : null}
        {words.map((text, i) => (
          <span key={i}>
            <span className={reveal.word} style={{ "--i": first + i }}>
              {text}
            </span>
            {i < words.length - 1 || lineIndex < lines.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    );
  });

  return (
    <section ref={rootRef} id="problems" aria-labelledby="problems-heading" className="relative z-10 -mt-[2rem] rounded-[2rem] bg-white font-sans text-navy">
      <div className="px-[1.25rem] pb-[5rem] pt-[4.5rem] lg:pb-[9rem] lg:pl-[3.5rem] lg:pr-[4.15rem] lg:pt-[6.7rem]">
        {/* tag on the left, heading on the right */}
        <div className="grid gap-[1.75rem] lg:grid-cols-2 lg:gap-0">
          <div>
            <p
              data-reveal=""
              className={`${reveal.reveal} inline-flex h-[1.9rem] items-center gap-[0.55rem] rounded-[0.35rem] bg-[#f6f1e2] px-[0.95rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.08em]`}
            >
              <span aria-hidden className="size-[0.4rem] rounded-full bg-gold" />
              {heading.tag}
            </p>
          </div>
          <h2 id="problems-heading" data-reveal="" className="text-[2.35rem] font-medium leading-[1.167] tracking-[-0.02em] lg:text-[3.333rem]">
            {headingLines}
          </h2>
        </div>

        <div className="mt-[3rem] grid lg:mt-[4.2rem] lg:grid-cols-2">
          {/* pinned list and progress bar (desktop only) */}
          <div className="hidden lg:block">
            <div data-reveal="" className={`${reveal.reveal} sticky top-[9rem] flex h-[min(42rem,calc(100svh-13rem))] flex-col justify-between pt-[2.1rem]`}>
              <nav aria-label={heading.tag}>
                <ul className="flex flex-col gap-[1.6rem]">
                  {items.map((item, index) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={index === active ? "true" : undefined}
                        onClick={(event) => scrollToCard(event, item.id)}
                        className={`text-[1.39rem] font-medium leading-[1.25] outline-none transition-colors duration-300 hover:text-navy focus-visible:underline ${
                          index === active ? "text-navy" : "text-[#a9b3c6]"
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div aria-hidden className="relative h-[2px] w-[6rem] overflow-hidden rounded-full bg-[#dfe3ea]">
                <span ref={fillRef} className="absolute inset-0 origin-left rounded-full bg-navy" style={{ transform: "scaleX(0.1)" }} />
              </div>
            </div>
          </div>

          {/* cards */}
          <div ref={cardsRef} className="grid gap-[4rem] lg:gap-[7rem]">
            {items.map((item, index) => {
              const Icon = ICONS[item.icon] ?? RiAwardLine;
              return (
                <article key={item.id} id={item.id} data-index={index} data-reveal="" className={`${reveal.reveal} scroll-mt-[9rem]`}>
                  <div className="relative aspect-[667/435] overflow-hidden rounded-[0.7rem] bg-navy">
                    {/* taller than the frame so it has room to drift */}
                    <div data-drift="" className="absolute inset-x-0 -bottom-[7%] -top-[7%]">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.alt ?? ""}
                          fill
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          loader={isRemote(item.image) ? unsplashLoader : undefined}
                          className="object-cover"
                          style={{ objectPosition: item.focus }}
                        />
                      ) : (
                        <div className={styles.art} data-variant={index % 4} />
                      )}
                    </div>
                    <span
                      aria-hidden
                      className="absolute left-[13%] top-1/2 flex size-[5rem] -translate-y-1/2 items-center justify-center rounded-[0.9rem] border border-white/25 bg-white/15 text-white backdrop-blur-md lg:size-[6.6rem] lg:rounded-[1.1rem]"
                    >
                      <Icon className="size-[1.8rem] lg:size-[2.3rem]" />
                    </span>
                  </div>

                  <h3 className="mt-[1.6rem] text-[1.5rem] font-medium leading-[1.25] tracking-[-0.01em] lg:mt-[2.2rem] lg:text-[1.667rem]">{item.title}</h3>
                  <p className="mt-[0.9rem] max-w-[40.6rem] text-[1.15rem] leading-[1.5] text-[#566074] lg:text-[1.22rem]">{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemsSection;
