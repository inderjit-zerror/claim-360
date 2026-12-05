"use client";

import { useEffect, useRef, useState } from "react";
import { RiArrowRightLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import PostArt from "./PostArt";
import PostMeta from "./PostMeta";
import styles from "./postSlider.module.css";

// How quickly a card settles after a drag or a click; higher is snappier.
// At 11 most of the move is over in a third of a second and it is fully still
// after about a second.
const STIFFNESS = 11;
// a swipe faster than this, in cards per second, moves on however short it was
const FLICK = 0.4;
// a card one place from the middle: this much see-through and this blurred (rem)
const SIDE_FADE = 0.55;
const SIDE_BLUR = 0.45;

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
// like %, but never negative: wrap(-1, 3) is 2
const wrap = (value, count) => ((value % count) + count) % count;

// How many places a card sits from the middle: 0, 0.4, 1, -1 ... The row is a
// loop, so the last card is one place to the left of the first.
const placeOf = (index, position, count) => {
  const ahead = wrap(index - position, count);
  return ahead >= count / 2 ? ahead - count : ahead;
};

// Where a card is drawn for its place. Every card lies in the same spot, in
// the middle, and is pushed sideways by whole card widths (plus the gaps);
// the further from the middle, the more faded and blurred it is.
const styleAt = (place) => {
  const far = Math.min(Math.abs(place), 1);
  return {
    transform: place === 0 ? "none" : `translate3d(calc(${(place * 100).toFixed(3)}% + ${place.toFixed(4)} * var(--gap)), 0, 0)`,
    opacity: (1 - SIDE_FADE * far).toFixed(3),
    filter: far < 0.004 ? "none" : `blur(${(SIDE_BLUR * far).toFixed(3)}rem)`,
  };
};

/**
 * The blog's articles as a row of wide cards: one in the middle, a slice of
 * the next and the previous either side, faded and blurred. The row follows
 * a sideways drag or swipe and settles on the nearest card; the dots, the
 * arrow keys and a click on a side card change card too. It is a loop, so it
 * never runs out.
 *
 * posts: the articles (see src/config/blog.js)
 * start: the card it opens on, counting from 0
 */
const PostSlider = ({ posts, start = 0 }) => {
  const stageRef = useRef(null);
  // set once the slider below is running: { show(index) }
  const sliderRef = useRef(null);
  const count = posts.length;
  const first = wrap(start, count);
  const [active, setActive] = useState(first);

  // The slider. All of it runs outside React: while the row moves, each frame
  // only writes a few styles, and nothing is rendered again.
  useEffect(() => {
    const stage = stageRef.current;
    const slides = [...stage.querySelectorAll("[data-slide]")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    // `position` counts cards: 1 shows the second one, 1.5 is halfway between
    // the second and the third. It keeps counting past either end of the
    // list (the row is a loop), so 3 shows the first card again.
    let position = first;
    let velocity = 0; // cards per second
    let target = first; // the card it is heading for
    let frame = 0;
    let before = 0; // time of the previous frame
    let drag = null;
    let swallow = false; // true just after a drag, so letting go is not a click

    // put every card where `position` says
    const paint = () => {
      slides.forEach((slide, index) => Object.assign(slide.style, styleAt(placeOf(index, position, count))));
    };

    // One frame of the glide. The row is pulled to its place like a weight on
    // a damped spring: quick off the mark, then easing in with no bounce.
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
      target = index;
      setActive(wrap(target, count));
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
      if (count < 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: position, pitch: 1, held: false, speed: 0, time: event.timeStamp };
    };

    const onPointerMove = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.held) {
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        // wait for a clear sideways movement: a tap or a scroll is not a drag
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        drag.held = true;
        // pick the row up from wherever it is, even in the middle of a glide
        drag.x = event.clientX;
        drag.from = position;
        // from one card to the next: a card's width and the gap after it
        drag.pitch = slides[0].offsetWidth + (parseFloat(getComputedStyle(stage).columnGap) || 0) || 1;
        cancelAnimationFrame(frame);
        frame = 0;
        stage.dataset.dragging = "true";
        // keep getting the pointer's moves when it leaves the row (the
        // browser refuses if the pointer is already gone, which is harmless)
        try {
          stage.setPointerCapture(drag.id);
        } catch {}
      }
      const next = drag.from - (event.clientX - drag.x) / drag.pitch;
      const dt = (event.timeStamp - drag.time) / 1000;
      if (dt > 0) drag.speed = 0.5 * drag.speed + 0.5 * ((next - position) / dt);
      drag.time = event.timeStamp;
      position = next;
      paint();
    };

    const onPointerUp = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { held, speed, time } = drag;
      drag = null;
      if (!held) return;
      delete stage.dataset.dragging;
      // the browser follows a drag with a click on whatever was under the
      // pointer: ignore that one, so a drag never opens an article
      swallow = true;
      setTimeout(() => {
        swallow = false;
      }, 0);
      // a finger that paused before lifting was not a flick
      velocity = event.timeStamp - time > 90 ? 0 : clamp(speed, -8, 8);
      // settle on the nearest card, or after a quick flick on the next one that way
      let index = Math.round(position);
      if (velocity > FLICK) index = Math.ceil(position);
      if (velocity < -FLICK) index = Math.floor(position);
      go(index);
    };

    const onClick = (event) => {
      if (swallow) {
        swallow = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // a click beside the card in the middle brings that side's card in
      const middle = slides[wrap(target, count)].getBoundingClientRect();
      if (event.clientX < middle.left) go(target - 1);
      else if (event.clientX > middle.right) go(target + 1);
    };

    const onKeyDown = (event) => {
      // only when the row itself has the focus, not a link inside a card
      if (event.target !== stage) return;
      if (event.key === "ArrowRight") go(target + 1);
      if (event.key === "ArrowLeft") go(target - 1);
    };

    // the browser's own drag of a picture or a link would get in the way
    const onDragStart = (event) => event.preventDefault();

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("keydown", onKeyDown);
    stage.addEventListener("dragstart", onDragStart);
    // a dot goes to its card the short way round the loop
    sliderRef.current = { show: (index) => go(target + placeOf(index, target, count)) };
    paint();

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointercancel", onPointerUp);
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("keydown", onKeyDown);
      stage.removeEventListener("dragstart", onDragStart);
      sliderRef.current = null;
    };
  }, [count, first]);

  return (
    <>
      <div
        ref={stageRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Articles"
        tabIndex={0}
        className={`${styles.stage} focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/30`}
      >
        {posts.map((post, index) => {
          const isActive = index === active;
          // the card on show and the ones next to it are fetched straight
          // away: a card waiting off to the side would otherwise load late
          const close = Math.abs(placeOf(index, active, count)) <= 1;
          return (
            <div
              key={post.id}
              data-slide=""
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={!isActive}
              // a side card cannot be clicked into or reached with the Tab key
              inert={!isActive}
              className={styles.slide}
              // where it is as the page opens; from then on the script above moves it
              style={styleAt(placeOf(index, first, count))}
            >
              <article className={styles.card}>
                <PostArt
                  post={post}
                  className={styles.art}
                  sizes="(min-width: 1024px) 38vw, 86vw"
                  preload={index === first}
                  loading={index === first ? undefined : close ? "eager" : "lazy"}
                />

                <div className="flex flex-1 flex-col justify-center px-[1.4rem] pb-[1.7rem] pt-[1.5rem] lg:px-[3.44rem] lg:py-[2.6rem]">
                  <PostMeta post={post} />
                  {/* the words keep the design's line length on wide cards */}
                  <h2 className="mt-[0.9rem] text-[1.6rem] font-medium leading-[1.28] tracking-[-0.02em] lg:mt-[0.83rem] lg:max-w-[30rem] lg:text-[2.222rem]">{post.title}</h2>
                  <p className="mt-[0.8rem] text-[1.1rem] leading-[1.48] text-[#4a5468] lg:mt-[1.04rem] lg:max-w-[30rem] lg:text-[1.215rem]">{post.excerpt}</p>
                  <Button
                    href={`/blog/${post.id}`}
                    variant="navy"
                    draggable={false}
                    className="mt-[1.7rem] h-[3.5rem]! gap-[0.75rem] self-start px-[1.93rem]! text-[1.11rem]! focus-visible:ring-navy/40! focus-visible:ring-offset-2 lg:mt-[2.55rem]"
                  >
                    Read article
                    <RiArrowRightLine aria-hidden className="size-[1.15rem]" />
                  </Button>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* the same, said aloud by a screen reader when the card changes */}
      <p aria-live="polite" className="sr-only">
        Article {active + 1} of {count}: {posts[active].title}
      </p>

      {/* one dot for each article; the long gold one is the card on show */}
      <div className="mt-[2.2rem] flex items-center justify-center gap-[0.48rem] lg:mt-[4.09rem]">
        {posts.map((post, index) => (
          <button
            key={post.id}
            type="button"
            aria-label={`Show article ${index + 1}: ${post.title}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => sliderRef.current?.show(index)}
            // the dot is tiny, so the space around it is clickable too
            className={`relative h-[0.6rem] rounded-full outline-none transition-[width,background-color] duration-500 before:absolute before:-inset-x-[0.24rem] before:-inset-y-[0.8rem] before:content-[''] focus-visible:ring-2 focus-visible:ring-navy/40 focus-visible:ring-offset-2 ${
              index === active ? "w-[2.9rem] bg-gold" : "w-[0.6rem] bg-[#f6f1e2] hover:bg-[#e9dab7]"
            }`}
          />
        ))}
      </div>
    </>
  );
};

export default PostSlider;
