"use client";
import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";
import { usePathname } from "next/navigation";
import { isLowTier, looksLowEnd, markLowTier, onLowTier } from "@/components/home/shared/quality";

export default function LenisScroll({ children }) {
  const lenis = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true });
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // On phones the address bar sliding away resizes the window on every
    // scroll. Scroll-linked sections must not re-measure the page for that.
    ScrollTrigger.config({ ignoreMobileResize: true });

    // A weak device gets the light version of the page (see shared/quality.js)
    if (looksLowEnd()) markLowTier();

    // --- smooth scrolling ---
    // Smooth scrolling is driven by script, so it is only as smooth as the
    // device is fast. On a weak device, or for anyone who asked for less
    // motion, the browser's own scrolling is used instead: it runs off the
    // main thread and stays fluid even when the page is busy.
    let instance = null;
    let raf = null;

    const start = () => {
      instance = new Lenis({
        lerp: 0.1,
        wheelMultiplier: 1,
        gestureOrientation: "vertical",
      });
      lenis.current = instance;
      window.lenis = instance;

      // Smooth scrolling runs on gsap's ticker, the same loop every animation
      // on the site uses, and it runs first. So on each frame the scroll
      // position is updated before anything that depends on it is drawn,
      // instead of two separate loops drifting a frame apart.
      const smooth = instance;
      raf = (time) => smooth.raf(time * 1000);
      gsap.ticker.add(raf, false, true);

      // keep ScrollTrigger animations in step with the smoothed position
      instance.on("scroll", ScrollTrigger.update);
    };

    const stop = () => {
      if (!instance) return;
      gsap.ticker.remove(raf);
      instance.destroy();
      instance = null;
      lenis.current = null;
      window.lenis = null;
    };

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isLowTier() && !calm) start();
    // the page can find out later that the device is slow (a 3D scene
    // measures it): hand scrolling back to the browser at that point
    const stopListening = onLowTier(stop);

    const handleResize = () => {
      instance?.resize();
    };
    window.addEventListener("resize", handleResize);

    // Scroll-linked sections remember where they sit on the page. When the
    // page changes height without the window changing size (a photo or a
    // font arriving late, a section opening), have them measure again, so
    // nothing animates from a stale position.
    //
    // Only when one of those sections has actually moved or changed size,
    // though: something opening further down the page (an FAQ answer, say)
    // moves none of them, and re-measuring then would be wasted work right
    // after an animation.
    const layoutOfTriggers = () =>
      ScrollTrigger.getAll().reduce((sum, trigger) => {
        if (!trigger.trigger) return sum;
        const box = trigger.trigger.getBoundingClientRect();
        return sum + Math.round(box.top + window.scrollY) * 3 + Math.round(box.height);
      }, 0);
    let remeasure = 0;
    let measured = -1;
    const pageSize = new ResizeObserver(() => {
      clearTimeout(remeasure);
      remeasure = setTimeout(() => {
        const layout = layoutOfTriggers();
        if (layout === measured) return;
        measured = layout;
        ScrollTrigger.refresh();
      }, 200);
    });
    pageSize.observe(document.body);

    return () => {
      clearTimeout(remeasure);
      pageSize.disconnect();
      stopListening();
      window.removeEventListener("resize", handleResize);
      stop();
    };
  }, []);

  return <>{children}</>;
}
