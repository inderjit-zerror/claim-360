// "What we can do for you" section on the home page: the services carousel
// and the "How it works" introduction under it.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// icon: one of the keys in ServiceIcon.jsx
// href: where the card goes. The /services pages do not exist yet.
//
// NOTE: the first three cards come from the design. The last three are draft
// copy (the design only shows the edge of a fourth card) and should be
// reviewed, replaced or removed.

export const SERVICES_HEADING = {
  tag: "What we can do for you",
  lines: [["One trusted partner."], ["Every", { accent: "recovery solution" }]],
};

export const SERVICES_CTA = { label: "Explore Services", href: "/services" };

export const SERVICES = [
  {
    id: "iepf-claims",
    title: "IEPF Claims",
    text: "Recovering shares and dividends transferred to the Investor Education & Protection Fund after 7+ years of inactivity.",
    icon: "bank",
    href: "/services/iepf-claims",
  },
  {
    id: "nri-services",
    title: "NRI Services",
    text: "End-to-end remote recovery for non-resident Indians — no travel to India required at any stage.",
    icon: "plane",
    href: "/services/nri-services",
  },
  {
    id: "share-transfer-demat",
    title: "Share Transfer & Demat",
    text: "Physical share certificate conversion, name rectification, and dematerialisation across all listed companies.",
    icon: "document",
    href: "/services/share-transfer-demat",
  },
  {
    id: "legal-heir-succession",
    title: "Legal Heir & Succession",
    text: "Succession certificates, probate and indemnity bonds arranged for families claiming a late relative's holdings.",
    icon: "scales",
    href: "/services/legal-heir-succession",
  },
  {
    id: "duplicate-share-certificates",
    title: "Duplicate Certificates",
    text: "Replacing lost, torn or misplaced share certificates through the company and its registrar, from affidavit to issue.",
    icon: "certificate",
    href: "/services/duplicate-share-certificates",
  },
  {
    id: "unclaimed-dividends",
    title: "Unclaimed Dividends",
    text: "Tracing dividends, bonus shares and other benefits that never reached you, and getting them paid into your account.",
    icon: "people",
    href: "/services/unclaimed-dividends",
  },
];

export const HOW_IT_WORKS = {
  tag: "How it works",
  lines: [["A clear path to"], [{ accent: "reclaiming" }, "what's yours"]],
  text: "We simplify a legally complex process into a guided, transparent experience — managed end to end by one team.",
};
