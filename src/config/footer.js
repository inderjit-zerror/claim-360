// Footer content.
//
// NOTE: only /about and /contact exist so far. The other links point at the
// addresses those pages are expected to have.
// NOTE: the social links go to each network's front page until the real
// profile addresses are added.
// NOTE: the three city photos are free-licence stock photos served straight
// from Unsplash's image servers. To use your own, save them under /public
// (for example /images/offices/mumbai.jpg) and put those paths here. The
// frame is about 3:2.

const UNSPLASH = "https://images.unsplash.com/";

// shown as three lines on a laptop; on a phone they run together
export const FOOTER_TAGLINE = ["India’s trusted investment recovery", "specialists. We navigate the complexities", "so you get back what’s rightfully yours."];

export const FOOTER_CTA = { label: "Get Free Consultation", href: "/contact" };

export const FOOTER_COLUMNS = [
  {
    title: "Services",
    links: [
      { label: "IEPF Claims", href: "/services/iepf-claims" },
      { label: "NRI Services", href: "/services/nri-services" },
      { label: "Share Transfers", href: "/services/share-transfer-demat" },
      { label: "Legal Documentation", href: "/services/legal-documentation" },
      { label: "Corporate Actions", href: "/services/corporate-actions" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Press & Media", href: "/press" },
      { label: "Blog", href: "/blog" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "FAQs", href: "/#faqs" },
      { label: "Investor Search", href: "/investor-search" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
  },
];

// icon: one of the keys in SOCIAL_ICONS inside Footer.jsx
export const FOOTER_SOCIALS = [
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
  { id: "x", label: "X", href: "https://x.com/" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
];

// the city name appears over the photo when the pointer is on it
export const FOOTER_OFFICES = [
  { id: "mumbai", city: "Mumbai", image: `${UNSPLASH}photo-1582477795644-d2b3348c0e75`, alt: "The Gateway of India, Mumbai" },
  { id: "new-delhi", city: "New Delhi", image: `${UNSPLASH}photo-1587474260584-136574528ed5`, alt: "India Gate, New Delhi, at dusk" },
  { id: "london", city: "London", image: `${UNSPLASH}photo-1745016176874-cd3ed3f5bfc6`, alt: "Big Ben and the Houses of Parliament, London, at sunset" },
];

export const FOOTER_LEGAL = {
  copyright: "© 2026 Claim 360. All rights reserved.",
  cin: "CIN: U74999DL2016PTC303092",
  links: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
    { label: "Disclaimer", href: "/disclaimer" },
  ],
};

// How the hero's 3D scene is framed behind the footer: magnified, with its
// centre pushed to the right so the ribbons rise behind the links and the
// left side stays calm for the text. x and y are 0..1 across and down.
export const FOOTER_SCENE_FRAME = { zoom: 1.5, x: 0.74, y: 0.45 };
