"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { RiAccountCircleLine, RiArrowDownSLine, RiCloseLine, RiMenuLine } from "@remixicon/react";
import Logo from "@/components/common/Logo";
import { NAV_CTA, NAV_LINKS, NAV_LOGIN } from "@/config/navigation";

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
  // On the home page it lies over the hero with no background of its own. The
  // other pages have no dark hero behind it, so there it takes its own navy
  // strip above the content.
  const overHero = pathname === "/";
  const placement = overHero ? "absolute inset-x-0 top-0" : "relative";
  const surface = mobileOpen ? "bg-[#060d1e]/95 backdrop-blur-md" : overHero ? "bg-transparent" : "bg-[#060d1e]";

  return (
    <div className={`${placement} ${surface} z-50 font-sans`}>
      <div className="relative flex h-[4.6rem] items-center justify-between px-[1.25rem] min-[750px]:h-[5.6rem] min-[750px]:pl-[3.28rem] min-[750px]:pr-[3.7rem]">
        <Link href="/" aria-label="Claim 360, home" onClick={closeAll} className="shrink-0">
          <Logo />
        </Link>

        {/* centre pill */}
        <nav aria-label="Main" className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 min-[750px]:block">
          <ul className="flex items-center rounded-full bg-[rgba(150,180,255,0.1)] p-[0.4rem] backdrop-blur-md">
            {NAV_LINKS.map((item) => {
              const hasMenu = !!item.children?.length;
              const expanded = openMenu === item.label;
              const pill = `flex h-[2.6rem] items-center whitespace-nowrap rounded-full px-[0.9rem] text-[1.125rem] leading-none outline-none transition-colors duration-200 hover:bg-white/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 ${
                expanded || isCurrent(pathname, item.href) ? "bg-white/[0.08] text-white" : "text-white/90"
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
                    <RiArrowDownSLine aria-hidden className={`size-[1.3rem] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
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
                            className="block whitespace-nowrap rounded-[0.8rem] px-[0.95rem] py-[0.75rem] text-[1.05rem] leading-none text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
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
        <div className="hidden items-center gap-[2.2rem] min-[750px]:flex">
          <Link href={NAV_LOGIN.href} onClick={closeAll} className="flex items-center gap-[0.48rem] text-[1.125rem] font-medium leading-none text-white transition-opacity duration-200 hover:opacity-75">
            <RiAccountCircleLine aria-hidden className="size-[1.58rem]" />
            {NAV_LOGIN.label}
          </Link>
          <Link
            href={NAV_CTA.href}
            onClick={closeAll}
            className="flex h-[3.3rem] items-center whitespace-nowrap rounded-full bg-white px-[1.5rem] text-[1.125rem] font-medium leading-none text-[#0b1428] transition-colors duration-200 hover:bg-[#f2b94b]"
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
          className="flex size-[3rem] items-center justify-center rounded-full bg-white/[0.07] text-white min-[750px]:hidden"
        >
          {mobileOpen ? <RiCloseLine aria-hidden className="size-[1.6rem]" /> : <RiMenuLine aria-hidden className="size-[1.6rem]" />}
        </button>
      </div>

      <div id="mobile-menu" hidden={!mobileOpen} className="max-h-[calc(100svh-4.6rem)] overflow-y-auto border-t border-white/10 px-[1.25rem] pb-[1.5rem] pt-[0.5rem] min-[750px]:hidden">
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
