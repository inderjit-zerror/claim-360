// "Why Claim 360" section on the home page.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// icon: one of the names in components/home/shared/LineIcon.jsx

export const WHY_HEADING = {
  tag: "Why Claim 360",
  lines: [["Clarity,", { accent: "expertise" }, ", and"], ["support you can rely on"]],
  text: "We promise transparency with no hidden fees or misleading claims. You’ll receive a straightforward overview of your recovery options right from the start.",
};

export const WHY_POINTS = [
  {
    id: "client-centric",
    icon: "people",
    title: "Client-centric solutions",
    text: "Every case is unique. We tailor our approach to each client’s investment situation and goals.",
  },
  {
    id: "integrity",
    icon: "shield",
    title: "Integrity & transparency",
    text: "No hidden fees, no false promises. A clear picture of your recovery prospects upfront.",
  },
  {
    id: "data-access",
    icon: "database",
    title: "Proprietary data access",
    text: "Our exclusive database identifies investments that registrars might overlook.",
  },
];
