// "How it works" steps on the home page (the section under the sphere).
//
// title / text: shown beside the picture
// image: either a web address, or a file under /public (for example
//        "/images/process/free-consultation.jpg"). If a file is named but is
//        not there yet, the step shows a navy placeholder instead.
//        The frame is 4:3 (the design's is 575 x 434).
// alt:   what the picture shows, for screen readers
// focus: optional, which part of the picture to keep when it is cropped,
//        for example "50% 30%" (across, down). Leave it out for the middle.
//
// NOTE: the four pictures are free-licence stock photos served straight from
// Unsplash's image servers. They are stand-ins: for the live site, save your
// final photos under /public/images/process/ and put their paths here.
//
// NOTE: only the first step's text comes from the design. The other three are
// draft copy and should be reviewed.

const UNSPLASH = "https://images.unsplash.com/";

export const PROCESS_STEPS = [
  {
    id: "free-consultation",
    title: "Free consultation",
    text: "Provide us with your investment information. Our team of specialists will evaluate your situation and create a detailed recovery plan tailored to your needs. Best of all, you won’t incur any fees until we’ve successfully helped you.",
    image: `${UNSPLASH}photo-1714974528737-3e6c7e4d11af`,
    alt: "Two advisers talking with a client around a meeting table",
  },
  {
    id: "document-verification",
    title: "Document verification",
    text: "We review your share certificates, dividend records and identity papers, trace every holding with the company and its registrar, and tell you exactly what is missing before anything is filed.",
    image: `${UNSPLASH}photo-1562564055-71e051d33c19`,
    alt: "Two people going through printed documents with a pen",
  },
  {
    id: "claim-filing",
    title: "Claim filing and follow-up",
    text: "Our team prepares and files every form, affidavit and indemnity for you, then follows up with the company, the registrar and the IEPF Authority until your claim is approved.",
    image: `${UNSPLASH}photo-1724985284026-dd2451e4857a`,
    alt: "A hand filling in paperwork beside a laptop",
  },
  {
    id: "recovery",
    title: "Recovery to your account",
    text: "Your shares are credited to your demat account and unpaid dividends to your bank account. Our fee is due only once your investment is back in your name.",
    image: `${UNSPLASH}photo-1758686254493-7b3e49a8f325`,
    alt: "An older couple smiling at a laptop at home",
  },
];
