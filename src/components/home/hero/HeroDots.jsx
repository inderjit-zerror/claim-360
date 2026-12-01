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
    const cells = Array.from(grid.children);
    const trail = [];
    const timers = new Set();
    let idleTimer = null;
    let tickTimer = null;
    let inView = false;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    // where the grid sits and how many columns it has: measured once, then
    // only again after the page has scrolled or changed size
    let box = null;
    let columns = 0;
    const forget = () => {
      box = null;
    };

    const shown = () => cells.filter((cell) => cell.offsetParent !== null);

    const clearIdle = () => {
      for (const cell of cells) {
        if (cell.dataset.trail !== "true") cell.dataset.active = "false";
      }
    };

    const twinkle = () => {
      if (!inView) return;
      clearIdle();
      const visible = shown();
      const count = Math.min(1 + Math.floor(Math.random() * 5), visible.length);
      for (let i = 0; i < count; i++) {
        visible[Math.floor(Math.random() * visible.length)].dataset.active = "true";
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

    // Runs at most once a frame however fast the mouse reports, and works out
    // the cell from the pointer position instead of asking the browser to
    // hit-test the page.
    const light = () => {
      frame = 0;
      if (!box) {
        box = grid.getBoundingClientRect();
        columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
      }
      const rect = box;
      if (pointerX < rect.left || pointerX >= rect.right || pointerY < rect.top || pointerY >= rect.bottom) return;
      const size = rect.width / columns;
      const cell = cells[Math.floor((pointerY - rect.top) / size) * columns + Math.floor((pointerX - rect.left) / size)];
      if (!cell || cell.offsetParent === null || trail[trail.length - 1] === cell) return;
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

    const onMove = (event) => {
      if (!inView) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(light);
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
    window.addEventListener("scroll", forget, { passive: true });
    window.addEventListener("resize", forget);

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", forget);
      window.removeEventListener("resize", forget);
      cancelAnimationFrame(frame);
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
