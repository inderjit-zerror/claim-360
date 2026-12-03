// Services page content. (The service cards themselves are shared with the
// home page: see src/config/services.js.)
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.

import { AUDIENCE_HEADING, AUDIENCE_IMAGE, AUDIENCE_LIST } from "./audience";
import { FAQS, FAQ_CONTACT } from "./faqs";

// The hero: words on the left, a picture on the right with a glass tile and
// an icon in the middle of it.
//
// NOTE: the picture is cut out of the design screenshot and enlarged, so it
// is a little soft. Replace public/images/services/hero.jpg with the original
// artwork WITHOUT the glass tile and icon (those are drawn by the page); the
// frame is about 5:4, 650 x 515 on a laptop, so 1600 x 1260 is plenty.
//
// icon:  one of the names in components/home/services/ServiceIcon.jsx
// links: `primary` is the gold button, `secondary` the white one, which
//        jumps to the grid of services under the hero (its id is "services").
export const SERVICES_HERO = {
  tag: "Our services",
  lines: [["Complete", { accent: "investment" }], [{ accent: "recovery" }, "solutions tailored"], ["to your unique needs"]],
  text: "We expertly manage every facet of your investment recovery journey, from IEPF claims to NRI portfolio management. Trust us to handle your financial needs with utmost precision and care.",
  primary: { label: "Free Consultation", href: "/contact" },
  secondary: { label: "Explore Services", href: "#services" },
  image: "/images/services/hero.jpg",
  icon: "certificate",
};

// "Who we help", under the grid of services: a picture on the left, words
// and a list on the right. The paragraph and the list are the home page's
// own (src/config/audience.js), so they are written once and stay the same
// on both pages; only the heading differs (two words in gold here).
//
// NOTE: the picture is the home page's, sharpened and saved at twice the
// size it is shown on a laptop. It comes from a design screenshot, not from
// the original photo, so close up it is still soft. Replace
// public/images/services/who-we-help.jpg with the original file when there
// is one (the frame is about 10:11, 622 x 682 on a laptop, so 1250 x 1370 or
// larger).
export const SERVICES_AUDIENCE = {
  tag: AUDIENCE_HEADING.tag,
  lines: [["Tailored guidance to meet"], [{ accent: "your specific" }, "needs"]],
  text: AUDIENCE_HEADING.text,
  list: AUDIENCE_LIST,
  image: { src: "/images/services/who-we-help.jpg", alt: AUDIENCE_IMAGE.alt },
};

// FAQs, the last section of the page. It is the home page's FAQ block
// (heading, questions and the "talk to us" corner all come from
// src/config/faqs.js) with one more question at the end.
//
// NOTE: the seventh question is from the design; its answer is draft copy,
// like answers two to six. Please check it before going live.
export const SERVICES_FAQS = [
  ...FAQS,
  {
    id: "documents",
    question: "What documents do I need to start my recovery claim?",
    answer:
      "Start with whatever you have: old share certificates, folio numbers, dividend warrants or letters from the company, along with your PAN, Aadhaar (or passport for NRIs), a cancelled cheque and your demat account details. Legal heirs also need the death certificate and proof of succession. If papers are missing, we help you trace the holding and arrange duplicates.",
  },
];

// NOTE: the portrait is the home page's, sharpened. It comes from a design
// screenshot where it is only about 125 px wide, so it is still soft; replace
// public/images/services/faq-contact.jpg with the original file when there
// is one (it is shown square, about 200 x 200, so 400 x 400 or larger).
export const SERVICES_FAQ_CONTACT = { ...FAQ_CONTACT, image: "/images/services/faq-contact.jpg" };
