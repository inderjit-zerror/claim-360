// Blog page content.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.

const UNSPLASH = "https://images.unsplash.com/";

// The hero: a centred tag, heading and a few words, then a few articles as a
// row of wide cards that can be dragged sideways.
//
// featured: the articles in that row, by id, in the order of the dots under
//           it. The row is a loop, so any number works (three or more looks
//           best: one in the middle and a slice of the next and the previous
//           either side). Each of them needs an `excerpt`.
// start:    which of them the page opens on, counting from 0. 1 puts the long
//           gold dot in the middle of three, as in the design.
export const BLOG_HERO = {
  tag: "Insights & guides",
  lines: [["Investment recovery hub"]],
  text: "Practical guides on IEPF claims, share transfers and recovering forgotten investments, written by the Claim360 team.",
  featured: ["inherited-shares-transmission", "iepf-share-recovery-guide", "unclaimed-dividends"],
  start: 1,
};

// The list under the hero: every article as a grid of cards, with the
// categories and a search box above it.
//
// The categories on the bar are not written here: they are read from the
// articles below, so a new `category` gets its own button by itself.
//
// pageSize: how many cards show at first, and how many each "Load More" adds
export const BLOG_LIST = {
  heading: "All articles",
  all: "All Articles",
  search: "Search here...",
  read: "Read More",
  more: "Load More",
  empty: "No articles match your search.",
  reset: "Show all articles",
  pageSize: 6,
};

// The article page (/blog/<id>): the words around the article itself.
//
// author:   shown beside the date when an article names no author of its own
// toc:      the heading over the list of the article's sections
// share:    the heading over the share buttons; `copy` and `copied` are what
//           the first button says to a screen reader before and after it has
//           copied the page's address
// note:     the word in bold that opens a note box
// cta:      the navy card at the end of every article
export const BLOG_ARTICLE = {
  author: "Claim360 Editorial Team",
  toc: "Table of content",
  share: "Share article",
  copy: "Copy link",
  copied: "Link copied",
  note: "Note:",
  cta: {
    title: "Ready to recover your unclaimed shares?",
    text: "Our team will check what is held in your name and guide you through every step, at no cost for the first consultation.",
    button: { label: "Get Free Consultation", href: "/contact" },
  },
};

// Every article, in the order of the grid.
//
// id:       also the last part of the article's address: /blog/<id>. The
//           words of the article are kept under the same id in
//           blogArticles.js.
// category: the small label above the title, and its button on the bar
// minutes:  reading time, shown as "8 min read"
// date:     the day it was published, as year-month-day. The article page
//           shows it as "12 Aug 2026".
// author:   optional, who wrote it. Left out, the article page shows
//           BLOG_ARTICLE.author.
// title:    the grid shows two lines of it and ends longer ones with "..."
// excerpt:  a few sentences, shown on the wide cards in the hero and looked
//           through by the search box. Only the featured articles need one.
// image:    a picture that fits the article, either a file under /public or
//           a web address. It is shown about 4:3 in the grid and 5:4 in the
//           hero.
// alt:      what the picture shows, for screen readers
// focus:    optional, which part of the picture to keep when it is cropped,
//           for example "30% 50%" (across, down). Leave it out for the middle.
// icon:     the icon on the glass tile, one of the names in
//           components/home/services/ServiceIcon.jsx
//
// NOTE: the first six articles are the ones in the grid's design. Two of
// their titles are cut off there: "...when companies merge" may go on, and
// "The Complete G..." was finished as "Guide". Please check both.
//
// NOTE: of the last three (the hero's), only "Unlocking your lost wealth"
// comes from the design. Its last sentence is cut short there ("...how
// Claim360 provides  in reclaiming..."), so "end-to-end support" was filled
// in from the half-hidden card beside it: please check it. The other two are
// draft copy, written so the row has cards to move between: replace them
// with real articles.
//
// NOTE: the design's bar reads "Email Automation", "Business Tips" and "Case
// Studies", which no article here belongs to (they look left over from a
// template). To get those names, give articles those categories.
//
// NOTE: the pictures are free-licence stock photos, served from Unsplash's
// image servers. Swap them for your own artwork whenever you like.
export const BLOG_POSTS = [
  {
    id: "share-transfer-process-guide",
    category: "Share Transfer",
    minutes: 8,
    date: "2026-11-18",
    title: "Navigating the share transfer process: a comprehensive guide",
    image: `${UNSPLASH}photo-1645484686977-dbddd9e1dc0a`,
    alt: "A pen lying beside an embossed seal on a document",
    icon: "swap",
  },
  {
    id: "claim-dividends-back-from-iepf",
    category: "IEPF Guide",
    minutes: 8,
    date: "2026-11-04",
    title: "Lost your dividends to IEPF? Here's how to claim them back",
    image: `${UNSPLASH}photo-1772779381083-096d249e1403`,
    alt: "Indian coins on a wooden surface",
    icon: "handCoin",
  },
  {
    id: "physical-share-certificates-to-demat",
    category: "Share Transfer",
    minutes: 8,
    date: "2026-10-21",
    title: "Your essential guide to converting physical share certificates to demat",
    image: `${UNSPLASH}photo-1559588501-59a118c47e59`,
    alt: "An old printed certificate",
    icon: "scan",
  },
  {
    id: "iepf-dividends-transferred-shares",
    category: "IEPF Guide",
    minutes: 8,
    date: "2026-10-07",
    title: "How to claim dividends from IEPF when shares are transferred",
    image: `${UNSPLASH}photo-1565371767810-ef913a6c8315`,
    alt: "Indian rupee banknotes spread out",
    icon: "scales",
  },
  {
    id: "old-share-certificates-company-merger",
    category: "IEPF Guide",
    minutes: 8,
    date: "2026-09-23",
    title: "What happens to your old share certificates when companies merge",
    image: `${UNSPLASH}photo-1760307837453-ce60cb209e52`,
    alt: "A stack of old, worn papers",
    icon: "merge",
  },
  {
    id: "recover-unclaimed-shares-iepf-funds",
    category: "IEPF Guide",
    minutes: 8,
    date: "2026-09-09",
    title: "How to Recover Unclaimed Shares & IEPF Funds in India: The Complete Guide",
    image: `${UNSPLASH}photo-1710918861747-785341fcaf7a`,
    alt: "Old coins and banknotes on a table beside a magnifying glass",
    icon: "fileSearch",
  },
  {
    id: "inherited-shares-transmission",
    category: "Share Transfer",
    minutes: 6,
    date: "2026-08-26",
    title: "Inherited shares: how to transfer them into your name",
    excerpt: "When a shareholder passes away, their shares do not move to the family by themselves. See how transmission works and which papers each legal heir needs.",
    image: `${UNSPLASH}photo-1710010966147-35c53f427a9b`,
    alt: "A fountain pen resting on a handwritten page",
    icon: "document",
  },
  {
    id: "iepf-share-recovery-guide",
    category: "IEPF Guide",
    minutes: 8,
    date: "2026-08-12",
    title: "Unlocking your lost wealth: a step-by-step guide to IEPF share recovery",
    excerpt: "Lost your shares? Learn the complete process of IEPF share recovery in India, and how Claim360 provides end-to-end support in reclaiming forgotten investments.",
    image: `${UNSPLASH}photo-1791220155199-ea27005fcacd`,
    alt: "Coins spilling out through the round door of a vault",
    icon: "unlock",
  },
  {
    id: "unclaimed-dividends",
    category: "IEPF Guide",
    minutes: 5,
    date: "2026-07-29",
    title: "Unclaimed dividends: how to find and claim yours",
    excerpt: "Dividends left unclaimed for seven years are moved to the IEPF, along with the shares they were paid on. Find out what is waiting in your name and how to get it back.",
    image: `${UNSPLASH}photo-1565374391015-af899382f2a6`,
    alt: "Gold-coloured coins spread across a dark surface",
    icon: "bank",
  },
];
