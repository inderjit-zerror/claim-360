"use client";

import Hero from "@/components/home/Hero";
import { PALETTE, SETTINGS } from "./hero/config";
import * as coinScene from "./hero/sharedScene";

/**
 * The hero of the home-v2 page: the same hero as the home page (text, dot
 * grid, click-and-hold cursor), with the second version of the 3D scene
 * behind it: rupee coins half sunk in mist instead of the ribbons.
 * See hero/config.js for what can be tuned.
 */
const HeroV2 = ({ children }) => (
  <Hero scene={coinScene} palette={PALETTE} holdDuration={SETTINGS.holdDuration}>
    {children}
  </Hero>
);

export default HeroV2;
