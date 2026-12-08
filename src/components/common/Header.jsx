"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { RiAccountCircleLine, RiArrowDownSLine, RiCloseLine, RiMenuLine } from "@remixicon/react";
import Logo from "@/components/common/Logo";
import { NAV_CTA, NAV_LINKS, NAV_LOGIN } from "@/config/navigation";

// pages that open with a dark, full-screen hero: the bar lies over it
const OVER_HERO = ["/", "/about", "/contact"];
// pages that open on white: the bar lies over the page too, in dark colours
const OVER_LIGHT = ["/services", "/blog", "/faq"];

// The bar's colours: white on the dark pages, navy on the white ones.
// Everything else about the bar (sizes, spacing, behaviour) is the same.
const TONES = {
  dark: {
    logo: "text-white",
    pill: "bg-[rgba(150,180,255,0.1)]",
    item: "hover:bg-white/[0.08] hover:text-white focus-visible:ring-white/60",
    itemOn: "bg-white/[0.08] text-white",
    itemOff: "text-white/90",
    login: "text-white",
    cta: "bg-white text-navy hover:bg-gold",
    menuButton: "bg-white/[0.07] text-white",
  },
  light: {
    logo: "text-navy",
    pill: "bg-[#faf8f3]",
    item: "hover:bg-white hover:text-navy focus-visible:ring-navy/40",
    itemOn: "bg-white text-navy",
    itemOff: "text-[#4a5468]",
    login: "text-navy",
    cta: "bg-navy text-white hover:bg-[#16264a]",
    menuButton: "bg-navy/[0.06] text-navy",
  },
};

const isCurrent = (pathname, href) => {
  const path = href.split("#")[0];
  return path !== "/" && (pathname === path || pathname.startsWith(`${path}/`));
};

const Header = () => {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState(null); // label of the open dropdown
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef(null);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(closeTimer.current);
    };
  }, []);

  const open = (label) => {
    clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  // a short grace period so the pointer can travel from the link to its panel
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };
  const closeAll = () => {
    clearTimeout(closeTimer.current);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  // Not sticky: the bar sits at the top of the page and scrolls away with it.
  // On pages that open with a dark hero it lies over the hero with no
  // background of its own, and on pages that open on white it lies over the
  // page in dark colours. The other pages have neither behind it, so there
  // it takes its own navy strip above the content.
  // an article (/blog/<id>) opens on white too, like the list of articles
  const overLight = OVER_LIGHT.includes(pathname) || pathname.startsWith("/blog/");
  const overPage = overLight || OVER_HERO.includes(pathname);
  const placement = overPage ? "absolute inset-x-0 top-0" : "relative";
  const surface = mobileOpen ? "bg-[#060d1e]/95 backdrop-blur-md" : overPage ? "bg-transparent" : "bg-[#060d1e]";
  // the open phone menu is a dark sheet on every page, so the bar goes dark with it
  const tone = overLight && !mobileOpen ? TONES.light : TONES.dark;

  return (
    <div className={`${placement} ${surface} z-50 font-sans`}>
      <div className="relative flex h-[4.6rem] items-center justify-between px-[1.25rem] lg:h-[5.4rem] lg:pl-[3.28rem] lg:pr-[3.7rem]">
        <Link href="/" aria-label="Claim 360, home" onClick={closeAll} className="shrink-0">
          <Logo className={tone.logo} />
        </Link>

        {/* centre pill */}
        <nav aria-label="Main" className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
          <ul className={`flex items-center rounded-full p-[0.4rem] ${tone.pill}`}>
            {NAV_LINKS.map((item) => {
              const hasMenu = !!item.children?.length;
              const expanded = openMenu === item.label;
              const pill = `flex h-[2.6rem] items-center whitespace-nowrap rounded-full px-[0.9rem] text-[1.05rem] leading-none outline-none transition-colors duration-200 focus-visible:ring-2 ${tone.item} ${
                expanded || isCurrent(pathname, item.href) ? tone.itemOn : tone.itemOff
              }`;

              if (!hasMenu) {
                return (
                  <li key={item.label}>
                    <Link href={item.href} onClick={closeAll} className={pill}>
                      {item.label}
                    </Link>
                  </li>
                );
              }

              return (
                <li
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => open(item.label)}
                  onMouseLeave={closeSoon}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
                  }}
                >
                  <button type="button" aria-haspopup="true" aria-expanded={expanded} onClick={() => (expanded ? setOpenMenu(null) : open(item.label))} className={pill}>
                    {item.label}
                    <RiArrowDownSLine aria-hidden className={`size-[1.2rem] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                  </button>

                  <div
                    className={`absolute left-0 top-full pt-[0.8rem] transition-[opacity,transform,visibility] duration-200 ${
                      expanded ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <ul className="min-w-[15rem] rounded-[1.2rem] border border-white/10 bg-[#0a1630]/90 p-[0.45rem] shadow-[0_1.5rem_3rem_rgba(0,0,0,0.35)] backdrop-blur-xl">
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <Link
                            href={child.href}
                            onClick={closeAll}
                            className="block whitespace-nowrap rounded-[0.8rem] px-[0.95rem] py-[0.75rem] text-[1rem] leading-none text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* right side */}
        <div className="hidden items-center gap-[2.2rem] lg:flex">
          <Link href={NAV_LOGIN.href} onClick={closeAll} className={`flex items-center gap-[0.48rem] text-[1.05rem] font-medium leading-none transition-opacity duration-200 hover:opacity-75 ${tone.login}`}>
            <RiAccountCircleLine aria-hidden className="size-[1.45rem]" />
            {NAV_LOGIN.label}
          </Link>
          <Link
            href={NAV_CTA.href}
            onClick={closeAll}
            className={`flex h-[3.2rem] items-center whitespace-nowrap rounded-full px-[1.45rem] text-[1.05rem] font-medium leading-none transition-colors duration-200 ${tone.cta}`}
          >
            {NAV_CTA.label}
          </Link>
        </div>

        {/* phone and tablet */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((value) => !value)}
          className={`flex size-[3rem] items-center justify-center rounded-full lg:hidden ${tone.menuButton}`}
        >
          {mobileOpen ? <RiCloseLine aria-hidden className="size-[1.6rem]" /> : <RiMenuLine aria-hidden className="size-[1.6rem]" />}
        </button>
      </div>

      <div id="mobile-menu" hidden={!mobileOpen} className="max-h-[calc(100svh-4.6rem)] overflow-y-auto border-t border-white/10 px-[1.25rem] pb-[1.5rem] pt-[0.5rem] lg:hidden">
        <ul>
          {NAV_LINKS.map((item) => (
            <li key={item.label} className="border-b border-white/10 py-[0.4rem]">
              <Link href={item.href} onClick={closeAll} className="block py-[0.75rem] text-[1.25rem] leading-none text-white">
                {item.label}
              </Link>
              {item.children?.length ? (
                <ul className="pb-[0.5rem] pl-[1rem]">
                  {item.children.map((child) => (
                    <li key={child.label}>
                      <Link href={child.href} onClick={closeAll} className="block py-[0.6rem] text-[1.05rem] leading-none text-white/70">
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-[1.25rem] flex items-center justify-between gap-[1rem]">
          <Link href={NAV_LOGIN.href} onClick={closeAll} className="flex items-center gap-[0.45rem] text-[1.15rem] font-medium leading-none text-white">
            <RiAccountCircleLine aria-hidden className="size-[1.5rem]" />
            {NAV_LOGIN.label}
          </Link>
          <Link href={NAV_CTA.href} onClick={closeAll} className="flex h-[3.2rem] shrink-0 items-center whitespace-nowrap rounded-full bg-white px-[1.4rem] text-[1.1rem] font-medium leading-none text-[#0b1428]">
            {NAV_CTA.label}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Header;
