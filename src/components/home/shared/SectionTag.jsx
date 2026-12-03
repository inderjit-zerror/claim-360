import reveal from "./reveal.module.css";

const TONES = {
  // on a white panel
  light: "bg-[#f6f1e2]",
  // on a dark section
  dark: "bg-[#2d4a87] text-white",
};

/**
 * The small label above a section's heading: a gold dot and a word or two in
 * capitals.
 *
 * tone: "light" on white (default), "dark" on the navy sections
 * now:  true at the very top of a page. The label then comes in by itself as
 *       the page opens; otherwise it fades up when it scrolls into view, with
 *       the rest of its section (see RevealSection.jsx).
 */
const SectionTag = ({ tone = "light", now = false, children }) => (
  <p
    data-reveal={now ? undefined : ""}
    className={`${now ? reveal.rise : reveal.reveal} inline-flex h-[1.9rem] items-center gap-[0.55rem] rounded-[0.35rem] ${TONES[tone] ?? TONES.light} px-[0.95rem] text-[0.9rem] font-medium uppercase leading-none tracking-[0.08em]`}
  >
    <span aria-hidden className="size-[0.4rem] rounded-full bg-gold" />
    {children}
  </p>
);

export default SectionTag;
