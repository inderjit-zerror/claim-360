"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CLOSE, NEAR, SEEN, joinOrb, leaveOrb, setOrbReach } from "./sharedOrb";
import styles from "./orbBackdrop.module.css";

// how far beyond the screen each distance reaches, as a share of its height
const REACH = [
  [NEAR, "100% 0px"],
  [CLOSE, "25% 0px"],
  [SEEN, "0px"],
];

/**
 * The 3D glass sphere, pinned to the screen behind a section. Put it first
 * inside a section that has `position: relative` and `clip-path: inset(0)`,
 * and give the section's content `position: relative` with a z-index so it
 * sits on top.
 *
 * A page may use it behind several sections: they share one scene, which is
 * carried to whichever section is on screen (see sharedOrb.js).
 *
 * scrollRef  ref to that section: its trip through the screen makes the
 *            sphere sink back, and the scene only runs while it is on screen
 * radius     size of the sphere on wide screens (default: orbConfig.js)
 * eager      true for a section at the very top of a page: the scene is
 *            asked for as soon as the browser has a quiet moment. Otherwise
 *            it is only asked for once the section is about a screen away,
 *            so it costs nothing while the visitor is still higher up.
 * onQuality  called with the scene's quality level (0 best, 4 lightest), at
 *            the start and whenever it drops
 */
const OrbBackdrop = ({ scrollRef, radius, eager = false, onQuality }) => {
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  // always the latest onQuality, without restarting anything when it changes
  const reportQuality = useEffectEvent((level) => onQuality?.(level));

  useEffect(() => {
    const root = scrollRef.current;
    const stage = stageRef.current;
    let idle = 0;

    joinOrb(stage, { scrollElement: root, radius, onShow: setReady, onQuality: (level) => reportQuality(level) });

    // keep the shared scene told how close this section is to the screen
    const observers = REACH.map(([flag, rootMargin]) => new IntersectionObserver(([entry]) => setOrbReach(stage, flag, entry.isIntersecting), { rootMargin }));
    const watch = () => observers.forEach((observer) => observer.observe(root));
    // at the top of a page the text comes first: wait for a quiet moment
    if (!eager) watch();
    else idle = window.requestIdleCallback ? window.requestIdleCallback(watch, { timeout: 1200 }) : window.setTimeout(watch, 150);

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      observers.forEach((observer) => observer.disconnect());
      leaveOrb(stage);
    };
  }, [scrollRef, radius, eager]);

  return (
    <div className={styles.pin} aria-hidden>
      <div ref={stageRef} className={styles.stage} data-ready={ready} />
      <div className={styles.overlay} />
    </div>
  );
};

export default OrbBackdrop;
