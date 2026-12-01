// "Who we help" section on the home page.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for words shown in gold.
//
// icon: one of the names in components/home/shared/LineIcon.jsx
// image: a file under /public. If the file is missing the section shows a
//        navy placeholder instead.
//
// NOTE: the picture is cut out of the design screenshot, so it is small and
// a little soft. Replace public/images/home/who-we-help.jpg with the original
// file (the frame is about 10:11, 625 x 685 on a laptop).

export const AUDIENCE_HEADING = {
  tag: "Who we help",
  lines: [["Tailored guidance to meet"], ["your specific needs"]],
  text: "Whether the investment was yours or your parents’, we start with what you remember. Even if it was purchased decades ago, we help you find the right information and guide you forward.",
};

export const AUDIENCE_LIST = [
  { id: "forgotten-holdings", icon: "search", text: "Investors with forgotten or unclaimed holdings" },
  { id: "families", icon: "people", text: "Families & legal heirs seeking rightful claims" },
  { id: "nri", icon: "plane", text: "NRIs, OCI & PIO cardholders living abroad" },
  { id: "rejected-claims", icon: "fileSearch", text: "Previously rejected claims requiring expert assistance" },
];

export const AUDIENCE_IMAGE = {
  src: "/images/home/who-we-help.jpg",
  alt: "An older man and a younger relative smiling as they look through a folder of old papers",
};
