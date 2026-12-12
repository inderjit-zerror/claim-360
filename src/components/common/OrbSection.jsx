"use client";

import { useRef, useState } from "react";
import { ORB_PALETTE } from "@/components/home/services/orbConfig";
import useReveal from "@/components/home/shared/useReveal";
import OrbBackdrop from "./OrbBackdrop";

/**
 * A dark section with the live 3D glass sphere pinned behind it.
 *
 * It renders the <section> itself, puts the sphere first inside it, and
 * fades in whatever is marked data-reveal as it scrolls into view. Only this
 * shell runs in the browser; the content handed to it can be plain HTML made
 * on the server.
 *
 * The class given to it must set `position: relative`, `clip-path: inset(0)`
 * and `background-color: var(--orb-background)` (see .section in
 * home/services/services.module.css), and the content needs
 * `position: relative` with a z-index to sit on top of the sphere.
 *
 * On a slow device the section is marked data-lite="true", so a style sheet
 * can swap frosted glass for something cheaper.
 *
 * radius: size of the sphere on wide screens (default: orbConfig.js)
 * eager:  true for a section at the very top of a page (see OrbBackdrop.jsx)
 * backdrop: the component drawn behind the section. Leave it out for the
 *         glass sphere; /home-v2 passes its own (home-v2/services/SealBackdrop.jsx)
 * Every other prop (id, className, aria-...) goes onto the <section>.
 */
const OrbSection = ({ radius, eager = false, backdrop: Backdrop = OrbBackdrop, children, ...rest }) => {
  const rootRef = useRef(null);
  const [lite, setLite] = useState(false);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  return (
    <section ref={rootRef} data-lite={lite} style={{ "--orb-background": ORB_PALETTE.background }} {...rest}>
      {/* from quality level 3 down the device is slow */}
      <Backdrop scrollRef={rootRef} radius={radius} eager={eager} onQuality={(level) => setLite(level >= 3)} />
      {children}
    </section>
  );
};

export default OrbSection;
