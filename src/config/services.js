// "What we can do for you": the six services. They are shown as a carousel
// on the home and About pages and as a grid on the Services page, so a change
// here shows in all three. The "How it works" introduction under the home
// page's carousel is here too.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// icon: one of the keys in ServiceIcon.jsx
// href: where the card goes. The pages for the single services do not exist
//       yet.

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
    id: "legal-documentation",
    title: "Legal Documentation",
    text: "Succession certificates, POA drafting, indemnity bonds, and all regulatory filings handled in-house.",
    icon: "scales",
    href: "/services/legal-documentation",
  },
  {
    id: "investment-tracing",
    title: "Investment Tracing",
    text: "Using our proprietary database to locate forgotten investments, old folios, and unclaimed dividends.",
    icon: "fileSearch",
    href: "/services/investment-tracing",
  },
  {
    id: "corporate-actions",
    title: "Corporate Actions",
    text: "Recovering unclaimed RBI bonds, company debentures, and fixed deposits from public and private entities.",
    icon: "buildings",
    href: "/services/corporate-actions",
  },
];

export const HOW_IT_WORKS = {
  tag: "How it works",
  lines: [["A clear path to"], [{ accent: "reclaiming" }, "what's yours"]],
  text: "We simplify a legally complex process into a guided, transparent experience — managed end to end by one team.",
};
