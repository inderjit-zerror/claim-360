"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import styles from "@/components/common/orbBackdrop.module.css";

/**
 * Third version of the 3D backdrop: the glass globe with a gyroscope inside
 * it, pinned to the screen behind a section. It takes the place of
 * common/OrbBackdrop.jsx (the glass sphere) and is used the same way: first
 * inside a section that has `position: relative` and `clip-path: inset(0)`.
 *
 * scrollRef  ref to that section: its trip through the screen turns the globe
 *            and makes it sink back, and the scene only runs while it is on screen
 * radius     size of the globe on wide screens (default: the home page's sphere)
 * onQuality  called with the scene's quality level (0 best, 4 lightest), at
 *            the start and whenever it drops
 *
 * three.js and the scene are only downloaded once the section is about a
 * screen away, so they cost nothing while the visitor is still higher up.
 */
const GyroBackdrop = ({ scrollRef, radius, onQuality }) => {
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  // always the latest onQuality, without restarting anything when it changes
  const reportQuality = useEffectEvent((level) => onQuality?.(level));

  useEffect(() => {
    const root = scrollRef.current;
    const stage = stageRef.current;
    let scene = null;
    let gone = false;

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        nearby.disconnect();
        import("./GyroScene")
          .then(({ default: GyroScene }) => {
            if (gone) return; // the page was left while it was loading
            scene = new GyroScene(stage, {
              scrollElement: root,
              radius,
              onReady: () => setReady(true),
              onQuality: (level) => reportQuality(level),
            });
          })
          .catch((error) => console.warn("3D globe could not start:", error));
      },
      { rootMargin: "100% 0px" }
    );
    nearby.observe(root);

    return () => {
      gone = true;
      nearby.disconnect();
      scene?.dispose();
      setReady(false);
    };
  }, [scrollRef, radius]);

  return (
    <div className={styles.pin} aria-hidden>
      <div ref={stageRef} className={styles.stage} data-ready={ready} />
      <div className={styles.overlay} />
    </div>
  );
};

export default GyroBackdrop;
