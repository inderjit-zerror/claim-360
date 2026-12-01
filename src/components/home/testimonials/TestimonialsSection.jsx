"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { RiArrowLeftLine, RiArrowRightLine, RiDoubleQuotesR, RiUserLine } from "@remixicon/react";
import { isRemote, unsplashLoader } from "../shared/images";
import RevealWords from "../shared/RevealWords";
import useNear from "../shared/useNear";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";
import styles from "./testimonials.module.css";

const ARROW =
  "flex size-[3.4rem] items-center justify-center rounded-full outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-navy/40 focus-visible:ring-offset-2";

// How many places a slide sits from the one being read: 0, 1, -1, 2, -2 ...
// The row is a loop, so the last slide is one step to the left of the first.
const placeOf = (index, active, count) => {
  const ahead = (((index - active) % count) + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
};

/**
 * Client testimonials: one card in the middle, the next and the previous
 * faded and blurred either side. Arrows, dots, a sideways drag or swipe, the
 * arrow keys and a click on a side card all change slide, and it loops.
 */
const TestimonialsSection = ({ heading, items }) => {
  const rootRef = useRef(null);
  const dragRef = useRef(null);
  // `from` is the slide shown before the current one; it tells a slide
  // whether it is moving along with the others or going round the back
  const [{ active, from }, setShown] = useState({ active: 0, from: 0 });
  const count = items.length;
  // how far every slide moves in this change (a dot can jump more than one)
  const shift = placeOf(from, active, count);

  useReveal(rootRef);
  // The slides off to the side are clipped, so the browser would not load
  // their photos until they slid in. Fetch them once the section is close.
  const near = useNear(rootRef);

  const show = (index) => setShown((shown) => ({ active: ((index % count) + count) % count, from: shown.active }));
  const step = (direction) => setShown((shown) => ({ active: (((shown.active + direction) % count) + count) % count, from: shown.active }));

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    dragRef.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event) => {
    const start = dragRef.current;
    dragRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // a clear sideways movement, not a tap and not a scroll
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
  };
  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <section ref={rootRef} id="testimonials" aria-labelledby="testimonials-heading" className="relative z-10 overflow-x-clip bg-white font-sans text-navy">
      <div className="pb-[4rem] pt-[3.5rem] lg:pb-[4rem] lg:pt-[3.2rem]">
        <div className="flex flex-col items-center px-[1.25rem] text-center">
          <p
            data-reveal=""
            className={`${reveal.reveal} inline-flex h-[1.9rem] items-center gap-[0.55rem] rounded-[0.35rem] bg-[#f6f1e2] px-[0.95rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.08em]`}
          >
            <span aria-hidden className="size-[0.4rem] rounded-full bg-gold" />
            {heading.tag}
          </p>
          <h2 id="testimonials-heading" data-reveal="" className="mt-[1.1rem] text-[2.35rem] font-medium leading-[1.167] tracking-[-0.02em] lg:text-[3.333rem]">
            <RevealWords lines={heading.lines} />
          </h2>
        </div>

        <div
          data-reveal=""
          role="group"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          className={`${reveal.reveal} ${styles.stage} mt-[2.5rem] select-none outline-none lg:mt-[4.1rem]`}
        >
          {items.map((item, index) => {
            const place = placeOf(index, active, count);
            const isActive = place === 0;
            return (
              <figure
                key={item.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                aria-hidden={!isActive}
                data-active={isActive}
                data-wrap={place - placeOf(index, from, count) !== shift}
                onClick={isActive ? undefined : () => show(index)}
                className={`${styles.slide} ${isActive ? "" : "cursor-pointer"}`}
                style={{ "--offset": place }}
              >
                <div className="flex flex-col rounded-[1.5rem] border border-[#ebedee] bg-[#faf8f3] p-[1.1rem] shadow-[0_1.6rem_3.2rem_rgba(11,20,40,0.05)] lg:flex-row lg:p-[1.67rem]">
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[0.86rem] bg-[#13264d] lg:aspect-square lg:w-[41.55%]">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="(min-width: 1024px) 31vw, 86vw"
                        loader={isRemote(item.image) ? unsplashLoader : undefined}
                        loading={near ? "eager" : "lazy"}
                        draggable={false}
                        className="object-cover"
                        style={{ objectPosition: item.focus }}
                      />
                    ) : (
                      <RiUserLine aria-hidden className="absolute left-1/2 top-1/2 size-[4rem] -translate-x-1/2 -translate-y-1/2 text-white/25" />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between px-[0.4rem] pb-[0.5rem] pt-[1.6rem] lg:py-[0.86rem] lg:pl-[3.28rem] lg:pr-[1.55rem]">
                    <div>
                      <span aria-hidden className="flex size-[3rem] items-center justify-center rounded-[0.7rem] bg-[#e8c878] lg:size-[3.55rem]">
                        <RiDoubleQuotesR className="size-[1.35rem]" />
                      </span>
                      <blockquote className="mt-[1.3rem] max-w-[30rem] text-[1.35rem] font-medium leading-[1.3] tracking-[-0.02em] lg:mt-[1.62rem] lg:text-[1.667rem]">
                        &quot;{item.quote}&quot;
                      </blockquote>
                    </div>

                    <figcaption className="mt-[2rem] flex flex-wrap items-end justify-between gap-x-[1.5rem] gap-y-[1rem]">
                      <div>
                        <p className="text-[1.25rem] font-medium leading-[1.25] tracking-[-0.01em] lg:text-[1.389rem]">{item.name}</p>
                        <p className="mt-[0.6rem] text-[0.972rem] leading-[1.3] text-[#4a5468]">{item.place}</p>
                      </div>
                      <p className="flex min-h-[2.74rem] items-center rounded-full border border-[#e6e8ec] bg-white px-[1.2rem] py-[0.5rem] text-[0.972rem] font-medium leading-[1.25] tracking-[-0.01em]">
                        {item.result}
                      </p>
                    </figcaption>
                  </div>
                </div>
              </figure>
            );
          })}
        </div>

        {/* dots on the left, arrows on the right */}
        <div className="mt-[2.5rem] flex items-center justify-between px-[1.25rem] lg:mt-[3.95rem] lg:px-[3.76rem]">
          <div className="flex items-center gap-[0.69rem]">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show testimonial ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => show(index)}
                className={`h-[0.55rem] rounded-full outline-none transition-[width,background-color] duration-500 focus-visible:ring-2 focus-visible:ring-navy/40 focus-visible:ring-offset-2 ${
                  index === active ? "w-[1.95rem] bg-gold" : "w-[0.55rem] bg-[#e9dab7] hover:bg-[#dcc58d]"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-[0.75rem]">
            <button type="button" aria-label="Previous testimonial" onClick={() => step(-1)} className={`${ARROW} border border-[#e6e8ec] bg-white text-navy hover:bg-[#f4f5f7]`}>
              <RiArrowLeftLine className="size-[1.2rem]" />
            </button>
            <button type="button" aria-label="Next testimonial" onClick={() => step(1)} className={`${ARROW} bg-navy text-white hover:bg-[#16264a]`}>
              <RiArrowRightLine className="size-[1.2rem]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
