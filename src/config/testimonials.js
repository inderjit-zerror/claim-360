// "Client testimonials" section on the home page.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// quote:  the client's own words (the quotation marks are added for you)
// name / place: who said it
// result: the short label in the pill
// image:  a square photo, either a file under /public or a web address.
//         Without one the card shows a plain navy panel.
// focus:  optional, which part of the photo to keep when it is cropped, for
//         example "50% 25%" (across, down). Leave it out for the middle.
//
// NOTE: only the first testimonial is real (it comes from the design). The
// other four are placeholders, there so the carousel has slides to move
// between. Their photos are free-licence stock portraits of strangers,
// served from Unsplash's image servers: they are NOT clients. Replace each
// placeholder with a real client's words and that client's own photo, or
// delete it. Never publish invented testimonials or a stranger's face beside
// a client's name.
//
// NOTE: the first photo is cut out of the design screenshot, so it is small
// and a little soft. Replace it with the original file.

export const TESTIMONIALS_HEADING = {
  tag: "Client testimonials",
  lines: [["Real", { accent: "Experiences" }, ". Lasting Trust"]],
};

const UNSPLASH = "https://images.unsplash.com/";

const PLACEHOLDER = {
  quote: "Placeholder. Add this client’s own words here before the site goes live.",
  name: "Client name",
  place: "Location",
  result: "What we recovered",
  alt: "",
  focus: "50% 25%",
};

export const TESTIMONIALS = [
  {
    id: "nalini-patel",
    quote: "I have had a successful and very efficient experience with the Claim 360 team — to guide me through the process of dematerializing my old shares. Their handholding was key for an NRI client like myself. Highly recommend!",
    name: "Nalini Patel",
    place: "United Kingdom",
    result: "Old shares dematerialized with NRI handholding",
    image: "/images/testimonials/nalini-patel.jpg",
    alt: "Nalini Patel",
  },
  { ...PLACEHOLDER, id: "placeholder-2", image: `${UNSPLASH}photo-1774437678715-fb40846dc252` },
  { ...PLACEHOLDER, id: "placeholder-3", image: `${UNSPLASH}photo-1789500381106-ba13068a6520` },
  { ...PLACEHOLDER, id: "placeholder-4", image: `${UNSPLASH}photo-1774437676976-655ad890b6ff` },
  { ...PLACEHOLDER, id: "placeholder-5", image: `${UNSPLASH}photo-1749189516333-168cfd97de0b` },
];
