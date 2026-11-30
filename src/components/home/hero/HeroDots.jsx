"use client";

import { useEffect, useRef } from "react";
import styles from "./hero.module.css";

const CELLS = 100; // 20 x 5 on desktop; CSS trims it to 6 x 4 on phones
const IDLE_DELAY = 1800; // ms of stillness before the grid starts twinkling
const IDLE_TICK = [800, 1500]; // ms between twinkles
const TRAIL_LIFE = 2400; // ms a cell stays lit after the pointer crossed it
const TRAIL_MAX = 45;

/**
 * Grid of dots. Cells light up under the pointer and leave a short trail;
 * left alone, a few random cells twinkle.
 */
const HeroDots = () => {
  const gridRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    const trail = [];
    const timers = new Set();
    let idleTimer = null;
    let tickTimer = null;
    let inView = false;

    const shown = () => Array.from(grid.children).filter((cell) => cell.offsetParent !== null);

    const clearIdle = () => {
      for (const cell of grid.children) {
        if (cell.dataset.trail !== "true") cell.dataset.active = "false";
      }
    };

    const twinkle = () => {
      if (!inView) return;
      clearIdle();
      const cells = shown();
      const count = Math.min(1 + Math.floor(Math.random() * 5), cells.length);
      for (let i = 0; i < count; i++) {
        cells[Math.floor(Math.random() * cells.length)].dataset.active = "true";
      }
      tickTimer = setTimeout(twinkle, IDLE_TICK[0] + Math.random() * (IDLE_TICK[1] - IDLE_TICK[0]));
    };

    const stopIdle = () => {
      clearTimeout(idleTimer);
      clearTimeout(tickTimer);
    };

    const armIdle = () => {
      stopIdle();
      idleTimer = setTimeout(twinkle, IDLE_DELAY);
    };

    const release = (cell) => {
      cell.dataset.active = "false";
      cell.dataset.trail = "false";
    };

    const onMove = (event) => {
      const rect = grid.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
      const cell = document.elementFromPoint(x, y)?.closest?.("[data-dot]");
      if (!cell || !grid.contains(cell) || trail[trail.length - 1] === cell) return;
      while (trail.length >= TRAIL_MAX) release(trail.shift());
      trail.push(cell);
      cell.dataset.active = "true";
      cell.dataset.trail = "true";
      const timer = setTimeout(() => {
        timers.delete(timer);
        const at = trail.indexOf(cell);
        if (at !== -1) trail.splice(at, 1);
        release(cell);
      }, TRAIL_LIFE);
      timers.add(timer);
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) {
        armIdle();
      } else {
        stopIdle();
        clearIdle();
      }
    });
    observer.observe(grid);
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", onMove);
      stopIdle();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div ref={gridRef} className={styles.dots} aria-hidden>
      {Array.from({ length: CELLS }, (_, index) => (
        <div key={index} className={styles.dot} data-dot="" data-active="false" data-trail="false" />
      ))}
    </div>
  );
};

export default HeroDots;
