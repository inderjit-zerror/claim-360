import { useEffect, useState } from "react";

// A section counts as "the one being read" once its heading has come up past
// this share of the screen's height.
const READING_LINE = 0.3;

/**
 * For a list of links to the sections of a page (a table of content, a list
 * of topics): which section is being read, and a click handler that glides
 * the page to a section.
 *
 * anchors: the ids of the section headings, in the order of the page
 *
 * Returns { current, go }:
 *   current  the id of the section being read
 *   go       use as onClick={(event) => go(event, anchor)} on a link to
 *            "#anchor". It scrolls with the site's smooth scrolling when that
 *            is running, the browser's own otherwise, and stops a little
 *            above the heading: by the heading's scroll-margin-top.
 */
export default function useSectionNav(anchors) {
  const [current, setCurrent] = useState(anchors[0]);
  // the list as one piece of text, so the effect below only runs again when
  // the ids themselves change, not every time the list is rebuilt
  const key = anchors.join("\n");

  useEffect(() => {
    const headings = key
      .split("\n")
      .map((anchor) => document.getElementById(anchor))
      .filter(Boolean);
    if (!headings.length) return undefined;

    // The last heading that has passed the reading line; before the first
    // one has, the first. A handful of headings to look at, and the list is
    // only drawn again when the answer changes, so this is cheap enough to
    // do on every scroll the browser reports (one a frame at most).
    const measure = () => {
      const line = window.innerHeight * READING_LINE;
      let reading = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > line) break;
        reading = heading;
      }
      setCurrent(reading.id);
    };

    // once now, for a page that opens part of the way down
    const first = requestAnimationFrame(measure);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [key]);

  const go = (event, anchor) => {
    const heading = document.getElementById(anchor);
    if (!heading) return;
    event.preventDefault();
    const gap = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
    if (window.lenis) {
      window.lenis.scrollTo(heading, { offset: -gap, duration: 1.1 });
    } else {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: heading.getBoundingClientRect().top + window.scrollY - gap, behavior: calm ? "instant" : "smooth" });
    }
  };

  return { current, go };
}
