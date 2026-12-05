// Large hairline icons for the service cards, drawn on a 48 x 48 grid.
// The stroke keeps the same thickness on screen whatever size the icon is.

const ICONS = {
  // a bank: a pediment on two pillars, standing on a plinth
  bank: (
    <>
      <path d="M24 7.3 7.7 17.2c-.8.5-.5 1.8.5 1.8h31.6c1 0 1.3-1.3.5-1.8z" />
      <circle cx="24" cy="14" r="1.05" fill="currentColor" stroke="none" />
      <path d="M12.3 19v16.9M19.1 19v16.9M28.9 19v16.9M35.7 19v16.9" />
      <path d="M10.6 35.9h26.8l3.5 4c.5.6.1 1.4-.7 1.4H7.8c-.8 0-1.2-.8-.7-1.4z" />
    </>
  ),
  // drawn nose up, then turned to fly up and to the right; the last two steps
  // of the transform size it and put it in the middle of the grid
  plane: (
    <path
      transform="translate(1.25 -1.25) rotate(45 24 24) translate(1.92 1.92) scale(0.92)"
      d="M24 3.5c1.9 0 2.9 2.2 2.9 4.6v8.6l15.3 9.5c.7.4 1.1 1.1 1.1 1.9v1.2c0 1.1-1 1.8-2 1.5l-14.4-4.3v8.1l4.3 3.4c.5.4.8 1 .8 1.6v.9c0 1-.9 1.7-1.9 1.4L24 40.2l-6.1 1.7c-1 .3-1.9-.4-1.9-1.4v-.9c0-.6.3-1.2.8-1.6l4.3-3.4v-8.1L6.7 30.8c-1 .3-2-.4-2-1.5v-1.2c0-.8.4-1.5 1.1-1.9l15.3-9.5V8.1c0-2.4 1-4.6 2.9-4.6z"
    />
  ),
  document: (
    <>
      <path d="M13 6.5h15.5L38 16v22.5a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3v-29a3 3 0 0 1 3-3z" />
      <path d="M28.5 6.5V13a3 3 0 0 0 3 3H38" />
      <path d="M16.5 19h5M16.5 26.5h15M16.5 33.5h15" />
    </>
  ),
  // scales: a beam through a ring, a pan hanging from each end
  scales: (
    <>
      <circle cx="24" cy="12.2" r="3.5" />
      <path d="M10.4 12.2h10.1M27.5 12.2h10.1M24 15.7v23M15.3 38.7h17.4" />
      <path d="M14.3 12.6 8.6 26.6a5.7 5 0 0 0 11.4 0z" />
      <path d="M33.7 12.6 28 26.6a5.7 5 0 0 0 11.4 0z" />
    </>
  ),
  // a document with a magnifying glass over its left edge
  fileSearch: (
    <>
      <path d="M11.9 16.3v-6.2a3 3 0 0 1 3-3h14.3l9.6 9.3v21.2a3 3 0 0 1-3 3H15.2a3.2 3.2 0 0 1-2.8-1.6" />
      <path d="M29.2 7.1v6.3a3 3 0 0 0 3 3h6.6" />
      <circle cx="14.6" cy="27.2" r="5.5" />
      <path d="m18.6 31.2 2.6 2.9" />
    </>
  ),
  // two office buildings, a tall one behind a lower one
  buildings: (
    <>
      <path d="M7 40.5h34" />
      <path d="M9.6 40.5V10a3 3 0 0 1 3-3h13.9a3 3 0 0 1 3 3v8.8" />
      <path d="M9.6 14.1h4.9M9.6 20.8h4.9M9.6 27.3h4.9" />
      <path d="M22.5 40.5V21.8a3 3 0 0 1 3-3h11.2a3 3 0 0 1 3 3v18.7" />
      <path d="M28.7 25.6h4.2M28.7 30.7h4.2M30.7 35.4v5.1" />
    </>
  ),
  certificate: (
    <>
      <path d="M25.5 33.5h-16a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3h29a3 3 0 0 1 3 3v11.5" />
      <path d="M13 16.5h14M13 22.5h8.5" />
      <circle cx="35" cy="30.5" r="5.5" />
      <path d="M31.5 34.8V43l3.5-2.4 3.5 2.4v-8.2" />
    </>
  ),
  // an open padlock: the shackle is free on the right
  unlock: (
    <>
      <path d="M14.4 20.1v-6.2a9.5 9.5 0 0 1 18.2-3.8" />
      <rect x="6.4" y="20.1" width="35.2" height="23.5" rx="3.4" />
      <circle cx="24" cy="31.9" r="2" />
    </>
  ),
  // two arrows passing each other: something changing hands
  swap: (
    <>
      <path d="M9.5 15.5h29M32 9l6.5 6.5L32 22" />
      <path d="M38.5 32.5h-29M16 26l-6.5 6.5L16 39" />
    </>
  ),
  // an open hand with two coins above it
  handCoin: (
    <>
      <circle cx="17" cy="11" r="4.5" />
      <circle cx="30.5" cy="18" r="4.5" />
      <path d="m5 29.5 9.5 12" />
      <path d="m7.8 33 7.9-7.4c.9-1 2.2-1.6 3.6-1.6h8.2a3.2 3.2 0 0 1 0 6.4h-5.5" />
      <path d="m12.9 39.5 2.2-2.2c.9-.8 2-1.2 3.2-1.2h8.4c2.2 0 4.3-.9 5.8-2.4l8-7.7a3.2 3.2 0 0 0-4.4-4.6l-7 6.3" />
    </>
  ),
  // a paper being scanned: the four corners of a frame around three lines
  scan: (
    <>
      <path d="M8 17v-5a4 4 0 0 1 4-4h5M31 8h5a4 4 0 0 1 4 4v5M40 31v5a4 4 0 0 1-4 4h-5M17 40h-5a4 4 0 0 1-4-4v-5" />
      <path d="M16 17.5h16M12.5 24h23M17.5 30.5h13" />
    </>
  ),
  // two lines joining into one
  merge: (
    <>
      <circle cx="14.5" cy="12.5" r="4.5" />
      <path d="M14.5 17v22.5" />
      <path d="M14.5 17c1 8.5 6.5 14 14.5 14.5" />
      <circle cx="33.5" cy="31.5" r="4.5" />
    </>
  ),
  people: (
    <>
      <circle cx="17" cy="15" r="5.5" />
      <path d="M6.5 39.5v-3a10.5 10.5 0 0 1 21 0v3" />
      <circle cx="33.5" cy="18.5" r="4.2" />
      <path d="M31 28.4a8.5 8.5 0 0 1 10.7 8.2v2.9" />
    </>
  ),
};

const ServiceIcon = ({ name, className = "" }) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
    {ICONS[name] ?? ICONS.document}
  </svg>
);

export default ServiceIcon;
