"use client";

import { useRef } from "react";
import useReveal from "./useReveal";

/**
 * A section whose pieces marked data-reveal fade in the first time they
 * scroll into view (the animation is in reveal.module.css).
 *
 * This is the only part of such a section that runs in the browser: all it
 * does is watch the scroll position. What is put inside it stays plain HTML
 * made on the server, so a section built this way adds next to nothing to
 * the scripts a page has to download and start.
 *
 * as: the element to render, "section" unless told otherwise. Every other
 *     prop (id, className, aria-...) goes straight onto that element.
 */
const RevealSection = ({ as: Tag = "section", children, ...rest }) => {
  const rootRef = useRef(null);

  useReveal(rootRef);

  return (
    <Tag ref={rootRef} {...rest}>
      {children}
    </Tag>
  );
};

export default RevealSection;
