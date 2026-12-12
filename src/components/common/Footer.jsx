"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { RiFacebookCircleFill, RiInstagramLine, RiTwitterXLine, RiYoutubeFill } from "@remixicon/react";
import Button from "@/components/common/Button";
import * as ribbonScene from "@/components/home/hero/sharedScene";
import { FOOTER_FRAME as COIN_FRAME } from "@/components/home-v2/hero/config";
import * as coinScene from "@/components/home-v2/hero/sharedScene";
import { FOOTER_FRAME as SILK_FRAME } from "@/components/home-v3/hero/config";
import * as silkScene from "@/components/home-v3/hero/sharedScene";
import { isRemote, unsplashLoader } from "@/components/home/shared/images";
import { FOOTER_COLUMNS, FOOTER_CTA, FOOTER_LEGAL, FOOTER_OFFICES, FOOTER_SCENE_FRAME, FOOTER_SOCIALS, FOOTER_TAGLINE } from "@/config/footer";
import styles from "./footer.module.css";

const SOCIAL_ICONS = {
  facebook: RiFacebookCircleFill,
  instagram: RiInstagramLine,
  x: RiTwitterXLine,
  youtube: RiYoutubeFill,
};

/**
 * Site footer. Behind it runs the same live 3D ribbon scene as the hero:
 * not a copy, the very same scene, borrowed while the footer is near the
 * screen (see home/hero/sharedScene.js). So it reacts to the pointer just as
 * the hero does and costs no extra memory.
 */
// pages whose last section is a white panel with rounded bottom corners: the
// footer starts underneath it, so its dark shows behind the corners
const TUCKED_UNDER = ["/", "/home-v2", "/home-v3", "/about", "/services", "/blog", "/faq"];
// (an article, /blog/<id>, ends the same way: see data-tuck below)
// pages that are dark from top to bottom and have no backdrop of their own:
// there the footer's scene is pinned behind the whole page, and the page's
// sections, which are see-through, lie over it
const BEHIND_PAGE = ["/contact"];
// the 3D the footer borrows: the home page's ribbons, except on the pages
// that show another version of the 3D, where it is that page's own hero scene
// (the field of coins, the silk ribbons)
const FIRST_3D = { scene: ribbonScene, frame: FOOTER_SCENE_FRAME };
const OTHER_3D = {
  "/home-v2": { scene: coinScene, frame: COIN_FRAME },
  "/home-v3": { scene: silkScene, frame: SILK_FRAME },
};

const Footer = () => {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const behindPage = BEHIND_PAGE.includes(pathname);
  const version = Object.hasOwn(OTHER_3D, pathname) ? pathname : "";

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const { scene, frame } = OTHER_3D[version] || FIRST_3D;
    const { showSceneIn, leaveScene } = scene;
    const ask = () => showSceneIn(stage, { scrollElement: root, frame, always: behindPage, onReady: () => setReady(true) });
    let idle = 0;
    let nearby = null;

    if (behindPage) {
      // the scene is on screen from the first moment, but the words come
      // first: ask for it once the browser has a quiet moment
      idle = window.requestIdleCallback ? window.requestIdleCallback(ask, { timeout: 1200 }) : window.setTimeout(ask, 150);
    } else {
      // ask for the scene whenever the footer comes within a screen of the viewport
      nearby = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) ask();
        },
        { rootMargin: "100% 0px" }
      );
      nearby.observe(root);
    }

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      nearby?.disconnect();
      leaveScene(stage);
      // the next page asks afresh, and fades the scene in when it has it
      setReady(false);
    };
  }, [behindPage, version]);

  return (
    <div ref={rootRef} data-tuck={TUCKED_UNDER.includes(pathname) || pathname.startsWith("/blog/")} data-behind={behindPage} className={`${styles.footer} font-sans`}>
      {/* pinned layers: the 3D scene, then a shade that keeps the text readable */}
      <div className={styles.pin} aria-hidden>
        <div ref={stageRef} className={styles.stage} data-ready={ready} />
        <div className={styles.overlay} />
      </div>

      <div className="relative z-10 px-[1.25rem] pt-[4rem] lg:px-[4.1rem] lg:pt-[6.74rem]">
        {/* the page above is as dark as the footer: a hairline marks where the footer begins */}
        {behindPage ? <div aria-hidden className="absolute inset-x-[1.25rem] top-0 h-px bg-white/[0.08] lg:inset-x-[4.1rem]" /> : null}
        <div className="grid gap-y-[3.5rem] lg:grid-cols-[1fr_49.8%]">
          {/* tagline and button at the top, social links level with the photos */}
          <div className="flex flex-col justify-between gap-[2.5rem]">
            <div>
              <p className="max-w-[30rem] text-[1.45rem] font-medium leading-[1.35] tracking-[-0.01em] lg:text-[1.667rem]">
                {FOOTER_TAGLINE.map((line, index) => (
                  <span key={line} className="lg:block">
                    {line}
                    {index < FOOTER_TAGLINE.length - 1 ? " " : null}
                  </span>
                ))}
              </p>
              <Button href={FOOTER_CTA.href} variant="white" className="mt-[2.2rem] lg:mt-[2.56rem]">
                {FOOTER_CTA.label}
              </Button>
            </div>

            <ul className="flex gap-[0.76rem]">
              {FOOTER_SOCIALS.map((social) => {
                const Icon = SOCIAL_ICONS[social.id];
                return (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex size-[2.85rem] items-center justify-center rounded-full bg-white/[0.08] text-white/70 outline-none transition-colors duration-200 hover:bg-white hover:text-navy focus-visible:bg-white focus-visible:text-navy"
                    >
                      <Icon aria-hidden className="size-[1.25rem]" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-[1.5rem] gap-y-[2.5rem] sm:grid-cols-3 lg:grid-cols-[36.5%_36.5%_1fr] lg:gap-0 lg:pt-[0.17rem]">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.title}>
                  <h2 className="text-[0.972rem] leading-[1.2] text-[#919db2]">{column.title}</h2>
                  <ul className="mt-[1.5rem] flex flex-col gap-[1.2rem] lg:mt-[1.92rem] lg:gap-[1.31rem]">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link href={link.href} className="text-[1.11rem] leading-[1.25] text-white/95 outline-none transition-colors duration-200 hover:text-gold focus-visible:text-gold">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>

            <ul className="mt-[3.5rem] grid grid-cols-3 gap-[0.6rem] lg:mt-[5.5rem] lg:gap-[0.83rem]">
              {FOOTER_OFFICES.map((office) => (
                <li key={office.id} tabIndex={0} className={`${styles.office} outline-none focus-visible:ring-2 focus-visible:ring-white/60`}>
                  <Image
                    src={office.image}
                    alt={office.alt}
                    fill
                    sizes="(min-width: 1024px) 16vw, 33vw"
                    loader={isRemote(office.image) ? unsplashLoader : undefined}
                    className="object-cover"
                  />
                  <span className={`${styles.city} text-[0.95rem] font-medium leading-none lg:text-[1.11rem]`}>{office.city}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-[4rem] flex flex-col gap-[1.2rem] border-t border-white/[0.08] pb-[2.5rem] pt-[2rem] text-[0.972rem] leading-[1.2] text-[#a0acba] lg:mt-[8.26rem] lg:flex-row lg:items-center lg:justify-between lg:pb-[3.1rem] lg:pt-[3rem]">
          <p>
            {FOOTER_LEGAL.copyright} <span className="whitespace-nowrap lg:ml-[0.35rem]">{FOOTER_LEGAL.cin}</span>
          </p>
          <ul className="flex flex-wrap items-center gap-y-[0.6rem]">
            {FOOTER_LEGAL.links.map((link, index) => (
              <li key={link.label} className={index ? "ml-[1.4rem] border-l border-white/15 pl-[1.4rem] lg:ml-[1.6rem] lg:pl-[1.6rem]" : ""}>
                <Link href={link.href} className="outline-none transition-colors duration-200 hover:text-white focus-visible:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Footer;
