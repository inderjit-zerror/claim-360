// Main navigation. Edit labels, links and dropdown items here.
// NOTE: the dropdown items are placeholders based on the homepage copy.
// Replace them with the real pages. An item without `children` is a plain link.

export const NAV_LINKS = [
  {
    label: "About us",
    href: "/about",
    children: [
      { label: "Who we are", href: "/about" },
      { label: "How it works", href: "/about#process" },
      { label: "FAQs", href: "/about#faqs" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "IEPF share recovery", href: "/services#iepf" },
      { label: "Unclaimed dividends", href: "/services#dividends" },
      { label: "Old share certificates", href: "/services#certificates" },
    ],
  },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Blog", href: "/blog" },
  { label: "Contact us", href: "/contact" },
];

export const NAV_LOGIN = { label: "Login", href: "/login" };
export const NAV_CTA = { label: "Free Consultation", href: "/contact" };
