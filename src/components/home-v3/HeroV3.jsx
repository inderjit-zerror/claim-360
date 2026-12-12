"use client";

import Hero from "@/components/home/Hero";
import { PALETTE, SETTINGS } from "./hero/config";
import * as silkScene from "./hero/sharedScene";

/**
 * The hero of the home-v3 page: the same hero as the home page (text, dot
 * grid, click-and-hold cursor), with the third version of the 3D scene behind
 * it: the home page's ribbons again, reshaped into two-tone silk of our own.
 * See hero/config.js for what can be tuned.
 */
const HeroV3 = ({ children }) => (
  <Hero scene={silkScene} palette={PALETTE} holdDuration={SETTINGS.holdDuration}>
    {children}
  </Hero>
);

export default HeroV3;
