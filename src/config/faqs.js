// "FAQs" section on the home page.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// NOTE: the six questions and the first answer come from the design. The
// other five answers are draft copy written to fit the rest of the site;
// please check them (fees and timelines especially) before going live.
//
// NOTE: the small portrait is cut out of the design screenshot, so it is
// small and a little soft. Replace public/images/home/faq-contact.jpg with
// the original file (it is shown square, about 200 x 200).

export const FAQ_HEADING = {
  tag: "FAQs",
  lines: [["Everything you need to"], [{ accent: "know before" }, "reclaiming"], ["what’s yours"]],
};

export const FAQS = [
  {
    id: "what-can-be-recovered",
    question: "What types of investments can Claim360 help recover?",
    answer:
      "We assist with unclaimed shares, dividends, physical share certificates, IEPF claims, inherited investments, and other eligible financial assets. Our team helps you understand the recovery process based on your situation.",
  },
  {
    id: "what-is-iepf",
    question: "What is IEPF, and how can I claim my unclaimed shares?",
    answer:
      "The Investor Education and Protection Fund (IEPF) is a Government of India fund. When dividends stay unclaimed for seven years in a row, those dividends and the shares behind them are transferred to it. They are still yours: the owner or their heirs can claim them back from the IEPF Authority. We prepare the application and the supporting documents and follow the claim through to credit.",
  },
  {
    id: "legal-heirs",
    question: "Can legal heirs recover investments belonging to a deceased family member?",
    answer:
      "Yes. Shares and dividends pass to the legal heirs through a process called transmission. Depending on the holding and whether a nominee was registered, it needs papers such as the death certificate and a succession certificate, probate or legal heir certificate. We tell you which apply to your case and handle the paperwork.",
  },
  {
    id: "nri",
    question: "Can NRIs recover investments in India without visiting the country?",
    answer:
      "Yes. The whole process can be handled remotely. Documents are signed and attested where you live, and we deal with the companies, registrars and authorities in India on your behalf.",
  },
  {
    id: "how-long",
    question: "How long does the investment recovery process take?",
    answer:
      "It depends on the type of claim and how complete the records are. Straightforward cases can be finished in a few months, while IEPF claims and cases that need succession documents usually take longer. We give you a realistic timeline once we have reviewed your documents.",
  },
  {
    id: "fees",
    question: "How much does Claim360 charge for its services?",
    answer:
      "The first consultation is free, and you pay no fees until we have successfully helped you. The fee depends on the size and complexity of the claim and is agreed with you before any work starts, with no hidden charges.",
  },
];

export const FAQ_CONTACT = {
  image: "/images/home/faq-contact.jpg",
  alt: "A member of the Claim 360 team",
  lines: ["Would you like to know", "if we’d be good fit?"],
  cta: { label: "Get Started", href: "/contact" },
};
