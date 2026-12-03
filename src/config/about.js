// About page content.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.

export const ABOUT_HERO = {
  tag: "About us",
  lines: [["Trusted Firm for", { accent: "Investment" }], [{ accent: "Recovery" }, "in India"]],
  text: "360 Degrees Management Services has been helping clients across India and abroad recover lost, forgotten, and unclaimed investments for over a decade.",
  cta: { label: "Explore Services", href: "/services" },
  // size of the glass sphere behind the hero (the home page's is 3.75)
  sphere: 3.2,
};

// "Who we are": the white panel under the hero.
//
// NOTE: the picture is cut out of the design screenshot, so it is small and
// a little soft. Replace public/images/about/who-we-are.jpg with the original
// file (the frame is about 4:3, 600 x 440 on a laptop).
export const ABOUT_INTRO = {
  tag: "Who we are",
  lines: [["Restoring What", { accent: "Rightfully" }], [{ accent: "Belongs" }, "to You"]],
  paragraphs: [
    "Founded over a decade ago, 360 Degrees Management Services, known as Claim360, was created to help investors reclaim their rightful assets. What began as a boutique advisory service has evolved into one of India’s most trusted investment recovery firms.",
    "Our team combines decades of financial expertise with a deep understanding of Indian regulatory frameworks, SEBI guidelines, and IEPF processes. We serve retail investors, HNIs, and NRIs across 11 countries, handling every aspect of recovery with precision and confidentiality.",
  ],
  stats: [
    { id: "experience", value: "10+", label: "Years of experience" },
    { id: "clients", value: "600+", label: "Clients served" },
    { id: "countries", value: "11", label: "Countries reached" },
    { id: "value", value: "₹450Cr+", label: "Active recovery value" },
  ],
  image: {
    src: "/images/about/who-we-are.jpg",
    alt: "An older couple at their dining table, going through paperwork together",
  },
};

// "Our purpose": two cards under a centred heading.
//
// icon: one of the names in components/home/shared/LineIcon.jsx
// textWidth: how wide the card's paragraph may run before it wraps. The two
//            differ so each paragraph breaks where the design breaks it.
export const ABOUT_PURPOSE = {
  tag: "Our purpose",
  lines: [[{ accent: "Built" }, "with a single purpose"]],
  cards: [
    {
      id: "mission",
      icon: "bank",
      label: "Our mission",
      title: "To help investors reclaim what is rightfully theirs.",
      text: "We trace forgotten shares, dividends and investments, take care of the paperwork, and stay with every case until the assets are back with their owners.",
      textWidth: "34rem",
    },
    {
      id: "belief",
      icon: "shield",
      label: "What we believe",
      title: "Every investment deserves to find its way back to its rightful owner.",
      text: "We simplify the complexities of recovering lost shares, unclaimed dividends and forgotten investments, so individuals and families can reclaim what is theirs with confidence and peace of mind.",
      textWidth: "37rem",
    },
  ],
};

// "Our journey": the company's story, read one milestone at a time.
//
// NOTE: only the first milestone (2016) is from the design. The other three
// are DRAFTS, marked `draft: true`: their years and wording are placeholders
// put together from figures used elsewhere on the site. Replace them with the
// real history before launch (`draft` itself is only a reminder, nothing
// reads it).
//
// NOTE: every picture is a stand-in from Unsplash (free licence), loaded
// straight from its servers. Swap each `src` for a real photo; a path such as
// "/images/about/journey-2016.jpg" under /public works too.
//
// photos: always three, in this order: the large one on the left (the title
//         and text sit under it), the one at the top in the middle (the year
//         sits under it), and the small one on the right. Each frame is 3:2;
//         `focus` (optional) is the part of the picture to keep when it is
//         cropped, as a CSS object-position such as "50% 30%".
const UNSPLASH = "https://images.unsplash.com/";

export const ABOUT_JOURNEY = {
  tag: "Our journey",
  lines: [["Built on", { accent: "Trust" }, ". Driven by"], ["Every Recovery."]],
  milestones: [
    {
      id: "beginning",
      year: "2016",
      title: "Where it all began",
      text: "Claim360 began with a simple mission: to help investors navigate the challenges of recovering lost and unclaimed investments.",
      photos: [
        { src: `${UNSPLASH}photo-1714974528718-b3b52f91c334`, alt: "Three colleagues talking a case through around a table" },
        { src: `${UNSPLASH}photo-1611095790444-1dfa35e37b52`, alt: "Two men going over figures together on a tablet" },
        { src: `${UNSPLASH}photo-1714974528703-e5ad41abc259`, alt: "An adviser and a client at a table with a laptop" },
      ],
    },
    {
      id: "full-recovery",
      draft: true,
      year: "2019",
      title: "From advice to full recovery",
      text: "What started as a boutique advisory service grew into a team that handles every step of a claim, from tracing records to the final transfer.",
      photos: [
        { src: `${UNSPLASH}photo-1758518729908-d4220a678d81`, alt: "Two people reviewing documents together" },
        { src: `${UNSPLASH}photo-1758519288480-1489c17b1519`, alt: "Two men signing a document at a table" },
        { src: `${UNSPLASH}photo-1521791055366-0d553872125f`, alt: "A hand filling in a form with a pen" },
      ],
    },
    {
      id: "abroad",
      draft: true,
      year: "2022",
      title: "Reaching investors abroad",
      text: "NRIs and families overseas began turning to us for help with holdings back home. Today our work reaches clients in 11 countries.",
      photos: [
        { src: `${UNSPLASH}photo-1569758267239-d08deb78bb1a`, alt: "The Bandra-Worli Sea Link running across the bay to Mumbai" },
        { src: `${UNSPLASH}photo-1595658658481-d53d3f999875`, alt: "The Gateway of India and the Mumbai waterfront seen from the sea" },
        { src: `${UNSPLASH}photo-1710582308582-55cc0c461c4e`, alt: "A city skyline of tall buildings" },
      ],
    },
    {
      id: "today",
      draft: true,
      year: "2026",
      title: "Trusted by 600+ clients",
      text: "A decade on, we look after more than ₹450Cr in active recoveries for retail investors, HNIs and NRIs.",
      photos: [
        { src: `${UNSPLASH}photo-1758518730151-cf64fddb4f0a`, alt: "A team working together in a modern office" },
        { src: `${UNSPLASH}photo-1681505531034-8d67054e07f6`, alt: "Two people shaking hands over a signed paper" },
        { src: `${UNSPLASH}photo-1758518727613-00192aed759b`, alt: "Three colleagues discussing documents at a table" },
      ],
    },
  ],
};

// "Client experience": three picture cards in a row. One is open and shows
// its story; pointing at (or tapping) another opens that one instead.
//
// NOTE: only the first story is from the design. The other two are DRAFTS,
// marked `draft: true`: placeholder wording in the same spirit. Replace them
// with the real ones (`draft` itself is only a reminder, nothing reads it).
//
// NOTE: the pictures are stand-ins from Unsplash (free licence), loaded
// straight from its servers. Swap each `src` for a real photo; a path such as
// "/images/about/story-1.jpg" under /public works too.
//
// focus: the point of the picture that matters most (usually a face), as
//        [across, down], each from 0 to 1: [0.5, 0.5] is the middle,
//        [0.2, 0.3] is towards the top left. A closed card is only a narrow
//        strip of its picture, and this is the point the strip is cut around.
export const ABOUT_EXPERIENCE = {
  tag: "Client experience",
  lines: [["Always know where"], ["your", { accent: "case" }, "stands"]],
  text: "Clients receive a dedicated case manager and access to the Claim 360 portal, with updates at each milestone.",
  cta: { label: "Get Started", href: "/contact" },
  stories: [
    {
      id: "family-legacy",
      title: "Preserving a Family’s Financial Legacy",
      text: "A family navigates the documentation and share transmission requirements associated with inherited investments.",
      image: { src: `${UNSPLASH}photo-1758691031749-607d43c14f63`, alt: "An older couple on their sofa, reading through documents together", focus: [0.6, 0.3] },
    },
    {
      id: "forgotten-shares",
      draft: true,
      title: "Recovering Long-Forgotten Shares",
      text: "A retired couple trace old paper share certificates and bring the holdings back into their own names.",
      image: { src: `${UNSPLASH}photo-1758686254056-6cd980b9aaee`, alt: "An older couple looking at a phone together", focus: [0.5, 0.3] },
    },
    {
      id: "claiming-from-abroad",
      draft: true,
      title: "Claiming From Abroad",
      text: "An investor living overseas recovers unclaimed dividends in India without having to travel.",
      image: { src: `${UNSPLASH}photo-1756312177954-d31ffd5fd68a`, alt: "A woman at a table working through papers with a calculator", focus: [0.66, 0.3] },
    },
  ],
};

// "Our team": four portraits in a row under a centred heading.
//
// NOTE: the portraits are cut out of the design screenshot, so they are small
// (about 150 x 190 before enlarging) and soft. Replace the files in
// public/images/about/team/ with the original photos, keeping the names (the
// frame is 4:5, about 325 x 400 on a laptop, so 800 x 1000 is plenty).
//
// linkedin: the address of the person's LinkedIn profile. None were given,
//           so they are empty: the icon shows, but it only becomes a link
//           once an address is filled in.
export const ABOUT_TEAM = {
  tag: "Our team",
  lines: [["The", { accent: "people" }, "behind every recovery"]],
  members: [
    { id: "balbir-saran", name: "Balbir Saran", role: "Founding Member & Senior Advisor", image: "/images/about/team/balbir-saran.jpg", linkedin: "" },
    { id: "sheekher-saran", name: "Sheekher Saran", role: "Founding Member & Managing Director", image: "/images/about/team/sheekher-saran.jpg", linkedin: "" },
    { id: "ashok-dhawan", name: "Ashok Dhawan", role: "Head of United Kingdom Operations", image: "/images/about/team/ashok-dhawan.jpg", linkedin: "" },
    { id: "nitish-tripathi", name: "Nitish Tripathi", role: "Head of Business Development", image: "/images/about/team/nitish-tripathi.jpg", linkedin: "" },
  ],
};

// "Our values": shown under the services carousel, over the glass sphere.
// (The carousel itself is the home page's: see src/config/services.js.)
//
// icon: one of the names in components/home/shared/LineIcon.jsx
export const ABOUT_VALUES = {
  tag: "Our values",
  lines: [["What", { accent: "guides" }, "every case"]],
  text: "The principles behind how we work with every client, from the first conversation to the final handover.",
  items: [
    { id: "client-centric", icon: "people", title: "Client-centric", text: "Each case gets personal attention. We work for you, not just on forms." },
    { id: "integrity", icon: "shield", title: "Integrity", text: "Transparent processes, honest timelines and no hidden fees ever." },
    { id: "proprietary-data", icon: "database", title: "Proprietary data", text: "Our database offers access to records few firms can reach." },
    { id: "global-expertise", icon: "globe", title: "Global expertise", text: "Serving clients across India, the UK, USA, UAE, Singapore and beyond." },
  ],
};
