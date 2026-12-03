"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { isRemote, unsplashLoader } from "@/components/home/shared/images";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import useNear from "@/components/home/shared/useNear";
import useReveal from "@/components/home/shared/useReveal";
import reveal from "@/components/home/shared/reveal.module.css";
import styles from "./journey.module.css";

// How quickly a slide settles after a click or a swipe; higher is snappier.
// At 11 most of the move is over in a third of a second and it is fully still
// after about a second.
const STIFFNESS = 11;
// share of the line that is filled on the first milestone (full on the last)
const FIRST_FILL = 0.375;
// a swipe faster than this, in slides per second, moves on however short it was
const FLICK = 0.4;
// dragged past the first or last slide, it follows the finger this much
const RESIST = 0.3;

const ARROW =
  "flex size-[3.3rem] items-center justify-center rounded-full outline-none transition-[background-color,color,opacity] duration-300 focus-visible:ring-2 focus-visible:ring-navy/40 focus-visible:ring-offset-2 disabled:cursor-default lg:size-[3.78rem]";

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
// 1 -> "01"
const two = (number) => String(number).padStart(2, "0");

// eager: fetch it now, even though it is waiting off to the side
const Photo = ({ photo, sizes, eager }) => (
  <div className={styles.frame}>
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      loader={isRemote(photo.src) ? unsplashLoader : undefined}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className="object-cover"
      style={{ objectPosition: photo.focus }}
    />
  </div>
);

/**
 * "Our journey": a timeline read one milestone at a time. Each milestone is a
 * slide with three pictures set at different heights, its year, a title and
 * a few words. The arrows, a sideways drag or swipe and the arrow keys move
 * between them; the line at the bottom fills up as the story moves on.
 */
const Journey = ({ journey }) => {
  const rootRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  // set once the slider below is running: { step(direction) }
  const sliderRef = useRef(null);
  const [active, setActive] = useState(0);
  const { milestones } = journey;
  const count = milestones.length;
  const last = count - 1;

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);
  // The slides waiting off to the side are clipped, so the browser would not
  // load their photos until they slid in. Once the section is close, the
  // photos of the slide on show and of the ones next to it are fetched; the
  // rest follow as the story moves on, always one slide ahead.
  const near = useNear(rootRef);
  const wanted = (index) => near && Math.abs(index - active) <= 1;

  // The slider. All of it runs outside React: while a slide glides, each frame
  // only writes a few styles, and nothing is rendered again.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    const years = [...track.querySelectorAll("[data-year]")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    // `position` counts slides: 0 shows the first, 1 the second, 1.5 is
    // halfway between the second and the third
    let position = 0;
    let velocity = 0; // slides per second
    let target = 0; // the slide it is heading for
    let frame = 0;
    let before = 0; // time of the previous frame
    let drag = null;

    // put everything where `position` says
    const paint = () => {
      // every slide is as wide as the track, so 100% is one slide
      track.style.transform = `translate3d(${-position * 100}%, 0, 0)`;
      // a year fades out as its slide leaves and in as it arrives
      years.forEach((year, index) => {
        year.style.opacity = clamp(1 - Math.abs(position - index), 0, 1).toFixed(3);
      });
      const done = last ? clamp(position / last, 0, 1) : 1;
      fill.style.transform = `scaleX(${(FIRST_FILL + (1 - FIRST_FILL) * done).toFixed(4)})`;
    };

    // One frame of the glide. The slide is pulled to its place like a weight
    // on a damped spring: quick off the mark, then easing in with no bounce.
    // This is the spring's exact path, so it moves the same on any screen,
    // fast or slow.
    const tick = (now) => {
      const dt = (now - before) / 1000;
      before = now;
      const offset = position - target;
      const pull = velocity + STIFFNESS * offset;
      const fade = Math.exp(-STIFFNESS * dt);
      position = target + (offset + pull * dt) * fade;
      velocity = (pull - STIFFNESS * (offset + pull * dt)) * fade;
      if (Math.abs(position - target) < 0.0004 && Math.abs(velocity) < 0.004) {
        position = target;
        velocity = 0;
        frame = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
      paint();
    };

    const go = (index) => {
      target = clamp(index, 0, last);
      setActive(target);
      if (still.matches) {
        // no gliding for visitors who asked for less motion
        position = target;
        velocity = 0;
        paint();
      } else if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: position, home: target, held: false, speed: 0, time: event.timeStamp };
    };

    const onPointerMove = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.held) {
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        // wait for a clear sideways movement: a tap or a scroll is not a drag
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        drag.held = true;
        // pick the slide up from wherever it is, even in the middle of a glide
        drag.x = event.clientX;
        drag.from = position;
        cancelAnimationFrame(frame);
        frame = 0;
        viewport.setPointerCapture(drag.id);
        viewport.dataset.dragging = "true";
      }
      let next = drag.from - (event.clientX - drag.x) / (viewport.clientWidth || 1);
      // past either end it follows more and more reluctantly
      if (next < 0) next *= RESIST;
      else if (next > last) next = last + (next - last) * RESIST;
      const dt = (event.timeStamp - drag.time) / 1000;
      if (dt > 0) drag.speed = 0.5 * drag.speed + 0.5 * ((next - position) / dt);
      drag.time = event.timeStamp;
      position = next;
      paint();
    };

    const onPointerUp = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { held, home, speed, time } = drag;
      drag = null;
      if (!held) return;
      delete viewport.dataset.dragging;
      // a finger that paused before lifting was not a flick
      velocity = event.timeStamp - time > 90 ? 0 : clamp(speed, -8, 8);
      // settle on the nearest slide, or after a quick flick on the next one
      // that way; never more than one slide from where the drag began
      let index = Math.round(position);
      if (velocity > FLICK) index = Math.ceil(position);
      if (velocity < -FLICK) index = Math.floor(position);
      go(clamp(index, home - 1, home + 1));
    };

    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") go(target + 1);
      if (event.key === "ArrowLeft") go(target - 1);
    };

    // the browser's own drag of a picture would get in the way
    const onDragStart = (event) => event.preventDefault();

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerUp);
    viewport.addEventListener("keydown", onKeyDown);
    viewport.addEventListener("dragstart", onDragStart);
    sliderRef.current = { step: (direction) => go(target + direction) };
    paint();

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerUp);
      viewport.removeEventListener("keydown", onKeyDown);
      viewport.removeEventListener("dragstart", onDragStart);
      sliderRef.current = null;
    };
  }, [last]);

  const current = milestones[active];

  return (
    <section
      ref={rootRef}
      id="our-journey"
      aria-labelledby="journey-heading"
      className="relative z-10 -mt-[1.6rem] rounded-t-[1.6rem] bg-white font-sans text-navy"
    >
      <div className="pb-[3.2rem] pt-[4.5rem] lg:pb-[4.6rem] lg:pt-[6.95rem]">
        <div className="flex flex-col items-center px-[1.25rem] text-center">
          <SectionTag>{journey.tag}</SectionTag>
          <h2 id="journey-heading" data-reveal="" className="mt-[1.2rem] text-balance text-[2.1rem] font-medium leading-[1.133] tracking-[-0.02em] lg:text-[3.333rem]">
            <RevealWords lines={journey.lines} />
          </h2>
        </div>

        {/* data-reveal only gets this marked when it scrolls into view; the
            rise of the three blocks is in journey.module.css */}
        <div
          ref={viewportRef}
          data-reveal=""
          role="group"
          aria-roledescription="carousel"
          aria-label="Our journey, milestone by milestone"
          tabIndex={0}
          className={`${styles.viewport} mt-[2.6rem] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/30 lg:mt-[3.91rem]`}
        >
          <div ref={trackRef} className={styles.track}>
            {milestones.map((milestone, index) => (
              <div
                key={milestone.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${milestone.year}, ${index + 1} of ${count}`}
                aria-hidden={index !== active}
                className={`${styles.slide} px-[1.25rem] lg:px-[4.1rem]`}
              >
                <div className={styles.scene}>
                  <div className={styles.large}>
                    <Photo photo={milestone.photos[0]} sizes="(min-width: 1024px) 26vw, 56vw" eager={wanted(index)} />
                    <h3 className="mt-[1.5rem] text-[1.45rem] font-medium leading-[1.2] tracking-[-0.01em] lg:mt-[1.42rem] lg:text-[1.667rem]">{milestone.title}</h3>
                    <p className="mt-[0.7rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:mt-[0.96rem] lg:max-w-[24.34rem] lg:text-[1.215rem]">{milestone.text}</p>
                  </div>

                  <div className={styles.middle}>
                    <Photo photo={milestone.photos[1]} sizes="(min-width: 1024px) 23vw, 60vw" eager={wanted(index)} />
                    <p data-year="" className="mt-[1.1rem] text-[3.4rem] font-medium leading-none tracking-[-0.02em] lg:mt-[3.69rem] lg:text-[4.444rem]" style={{ opacity: index === 0 ? 1 : 0 }}>
                      {milestone.year}
                    </p>
                  </div>

                  <div className={styles.small}>
                    <Photo photo={milestone.photos[2]} sizes="(min-width: 1024px) 17vw, 34vw" eager={wanted(index)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* where we are in the story on the left, the arrows on the right */}
        <div data-reveal="" className={`${reveal.reveal} mt-[2.2rem] flex items-center px-[1.25rem] lg:mt-[3.32rem] lg:px-[4.1rem]`}>
          <p aria-hidden className="flex w-[5.3rem] shrink-0 items-baseline lg:w-[6.8rem]">
            <span className="text-[1.9rem] font-medium leading-none tracking-[-0.02em] lg:text-[2.083rem]">{two(active + 1)}</span>
            <span className="ml-[0.55rem] text-[0.83rem] leading-none text-[#8f98a8]">/{two(count)}</span>
          </p>
          {/* the same, said aloud by a screen reader when the slide changes */}
          <p aria-live="polite" className="sr-only">
            Milestone {active + 1} of {count}: {current.year}, {current.title}
          </p>

          <div aria-hidden className={`${styles.rail} flex-1`}>
            <span ref={fillRef} className={styles.fill} style={{ transform: `scaleX(${FIRST_FILL})` }} />
          </div>

          <div className="ml-[1.4rem] flex shrink-0 items-center gap-[0.75rem] lg:ml-[2.26rem] lg:gap-[0.96rem]">
            <button
              type="button"
              aria-label="Previous milestone"
              disabled={active === 0}
              onClick={() => sliderRef.current?.step(-1)}
              className={`${ARROW} border border-[#e6e8ec] bg-white text-navy enabled:hover:bg-[#f4f5f7] disabled:text-navy/40`}
            >
              <RiArrowLeftLine className="size-[1.15rem]" />
            </button>
            <button
              type="button"
              aria-label="Next milestone"
              disabled={active === last}
              onClick={() => sliderRef.current?.step(1)}
              className={`${ARROW} bg-navy text-white enabled:hover:bg-[#16264a] disabled:opacity-35`}
            >
              <RiArrowRightLine className="size-[1.15rem]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Journey;
