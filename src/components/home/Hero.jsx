"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PALETTE, SETTINGS } from "./hero/config";
import HeroDots from "./hero/HeroDots";
import * as ribbonScene from "./hero/sharedScene";
import styles from "./hero/hero.module.css";

const RING_RADIUS = 71; // in the 150 x 150 cursor viewBox
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const INTERACTIVE = "a, button, input, select, textarea, label, [role='button'], [data-hero-cursor-hide]";

/**
 * Hero, one and a half screens tall. The 3D scene stays pinned behind it and the camera
 * sinks and turns as the page scrolls; the next section slides up over it.
 *
 * children   content for the first screen (laid over the scene)
 * dots       show the interactive dot grid at the foot of the hero
 * holdCursor show the click-and-hold ring and enable the fly-through
 *
 * The last three are only passed by the home-v2 page, which shows a different
 * 3D scene behind the same hero. Left out, the hero is exactly as before.
 * scene        the module that shares a 3D scene between the hero and the
 *              footer (default: the ribbons, hero/sharedScene.js)
 * palette      { background, accent } of that scene
 * holdDuration seconds the click-and-hold ring takes to fill
 */
const Hero = ({ children, dots = true, holdCursor = true, scene = ribbonScene, palette = PALETTE, holdDuration = SETTINGS.holdDuration }) => {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const cursorRef = useRef(null);
  const progressRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    const progress = progressRef.current;

    // The 3D scene is shared with the footer (see hero/sharedScene.js), so the
    // hero asks for it each time it comes near the screen. The first time,
    // that also downloads three.js: on demand, and only once the browser has
    // a quiet moment, so the text and navbar never wait for it.
    let idle = 0;
    const cancelIdle = () => (window.cancelIdleCallback ? window.cancelIdleCallback(idle) : window.clearTimeout(idle));
    const ask = () => scene.showSceneIn(stage, { scrollElement: root, onReady: () => setReady(true) });
    const nearby = new IntersectionObserver(
      ([entry]) => {
        cancelIdle();
        if (!entry.isIntersecting) return;
        idle = window.requestIdleCallback ? window.requestIdleCallback(ask, { timeout: 1200 }) : window.setTimeout(ask, 150);
      },
      { rootMargin: "50% 0px" }
    );
    nearby.observe(root);
    const leave = () => {
      nearby.disconnect();
      cancelIdle();
      scene.leaveScene(stage);
    };

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!holdCursor || !finePointer || !cursor) return leave;

    // --- click-and-hold cursor ---
    const pointer = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };
    let moved = false;
    let holding = false;
    const setX = gsap.quickSetter(cursor, "x", "px");
    const setY = gsap.quickSetter(cursor, "y", "px");

    const follow = () => {
      if (!moved) return;
      const dx = pointer.x - position.x;
      const dy = pointer.y - position.y;
      // it has caught up with the pointer: nothing to move until the pointer does
      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) return;
      position.x += dx * 0.2;
      position.y += dy * 0.2;
      setX(position.x);
      setY(position.y);
    };

    const onMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!moved) {
        moved = true;
        position.x = pointer.x;
        position.y = pointer.y;
      }
      const overControl = !!event.target.closest?.(INTERACTIVE);
      cursor.dataset.visible = String(holding || !overControl);
    };

    const startHold = (event) => {
      if (holding || event.button !== 0 || !event.isPrimary) return;
      if (event.target.closest?.(INTERACTIVE)) return;
      event.preventDefault();
      holding = true;
      root.dataset.holding = "true";
      cursor.dataset.holding = "true";
      cursor.dataset.visible = "true";
      scene.sceneIn(stage)?.press();
      gsap.killTweensOf(progress);
      gsap.fromTo(progress, { strokeDashoffset: CIRCUMFERENCE }, { strokeDashoffset: 0, duration: holdDuration, ease: "none" });
    };

    const endHold = () => {
      if (!holding) return;
      holding = false;
      root.dataset.holding = "false";
      cursor.dataset.holding = "false";
      scene.sceneIn(stage)?.release();
      gsap.killTweensOf(progress);
      gsap.to(progress, { strokeDashoffset: CIRCUMFERENCE, duration: 0.6, ease: "power3.out" });
    };

    const onLeave = () => {
      endHold();
      cursor.dataset.visible = "false";
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", startHold);
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", endHold);
    window.addEventListener("pointercancel", endHold);
    window.addEventListener("blur", endHold);
    gsap.ticker.add(follow);

    return () => {
      leave();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", startHold);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", endHold);
      window.removeEventListener("pointercancel", endHold);
      window.removeEventListener("blur", endHold);
      gsap.ticker.remove(follow);
      gsap.killTweensOf(progress);
    };
  }, [holdCursor, scene, holdDuration]);

  return (
    <section
      ref={rootRef}
      className={styles.hero}
      data-holding="false"
      style={{ backgroundColor: palette.background, "--hero-accent": palette.accent }}
    >
      {/* pinned layers: the 3D scene, then a vignette and fine dot screen over it */}
      <div className={styles.pin} aria-hidden>
        <div ref={stageRef} className={styles.stage} data-ready={ready} />
        <div className={styles.overlay} />
      </div>

      {/* first screen: hero content goes here */}
      <div className={`${styles.screen} ${styles.hideOnHold}`}>{children}</div>

      {/* the half screen below the first one */}
      {dots ? (
        <div className={`${styles.dotsWrap} ${styles.hideOnHold}`}>
          <HeroDots />
        </div>
      ) : null}

      {holdCursor ? (
        <div ref={cursorRef} className={styles.cursor} data-visible="false" data-holding="false" aria-hidden>
          <svg viewBox="0 0 150 150" className={styles.cursorSvg}>
            <circle className={styles.cursorRing} cx="75" cy="75" r={RING_RADIUS} />
            <circle
              ref={progressRef}
              className={styles.cursorProgress}
              cx="75"
              cy="75"
              r={RING_RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE}
            />
          </svg>
          <div className={styles.cursorContent}>
            <span className={styles.cursorBar} />
            <span className={styles.cursorBar} />
          </div>
          <span className={styles.cursorText}>Click and hold</span>
        </div>
      ) : null}
    </section>
  );
};

export default Hero;
