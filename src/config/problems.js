// "Problems we solve" section on the home page.
//
// label: the short name in the list on the left
// title / text: shown under the picture
// icon: one of the keys in ICONS inside ProblemsSection.jsx
// image: either a web address, or a file under /public (for example
//        "/images/problems/lost-share-certificates.jpg"). If a file is named
//        but is not there yet, the card shows a navy placeholder instead.
//        The frame is about 3:2 (667 x 435 in the design).
// alt:   what the picture shows, for screen readers
// focus: optional, which part of the picture to keep when it is cropped,
//        for example "70% 40%" (across, down). Leave it out for the middle.
//
// NOTE: the four pictures are free-licence stock photos served straight from
// Unsplash's image servers. They are stand-ins: for the live site, save your
// final photos under /public/images/problems/ and put their paths here.
//
// NOTE: only the first item's text comes from the design. The other three are
// draft copy and should be reviewed.

const UNSPLASH = "https://images.unsplash.com/";

export const PROBLEMS_HEADING = { tag: "Problems we solve", accent: "Investments", lines: ["lost to time,", "found again"] };

export const PROBLEMS = [
  {
    id: "lost-share-certificates",
    label: "Lost Share Certificates",
    title: "Lost share certificates",
    text: "A misplaced or damaged share certificate doesn't mean the investment is gone. We guide you through verification, documentation and the issue of duplicate certificates.",
    icon: "certificate",
    image: `${UNSPLASH}photo-1758612898679-61a088334d73`,
    alt: "An older man in glasses working at a laptop at home",
  },
  {
    id: "unclaimed-dividends",
    label: "Unclaimed Dividends",
    title: "Unclaimed dividends",
    text: "Dividends left unclaimed for seven years move to the IEPF, along with the shares they belong to. We trace what is owed to you and file the claim to bring both back.",
    icon: "dividends",
    image: `${UNSPLASH}photo-1565373679107-344d38dbf734`,
    alt: "Indian rupee banknotes and coins",
  },
  {
    id: "inherited-investments",
    label: "Inherited Investments",
    title: "Inherited investments",
    text: "When a shareholder passes away, their holdings do not move to the family on their own. We handle the transmission to legal heirs, from succession papers to the final credit.",
    icon: "family",
    image: `${UNSPLASH}photo-1528569937393-ee892b976859`,
    alt: "Hands holding an album of old family photographs",
  },
  {
    id: "nri-investment-recovery",
    label: "NRI Investment Recovery",
    title: "NRI investment recovery",
    text: "Living abroad makes old Indian investments hard to follow up. We deal with the companies, registrars and the IEPF on your behalf, so nothing needs a trip home.",
    icon: "global",
    image: `${UNSPLASH}photo-1522199873717-bc67b1a5e32b`,
    alt: "A traveller reading the departures board in an airport",
  },
];
