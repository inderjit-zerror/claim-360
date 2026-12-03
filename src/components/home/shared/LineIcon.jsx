// Small hairline icons shared by the home page sections, drawn on a
// 24 x 24 grid in the current text colour.

const ICONS = {
  people: (
    <>
      <circle cx="9" cy="7" r="4" />
      <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-3.6 8-10V5.2L12 2 4 5.2V12c0 6.4 8 10 8 10z" />
      <path d="m9 11.8 2.1 2.1 3.9-4" />
    </>
  ),
  // a bank: a pediment on four columns
  bank: (
    <>
      <path d="M12 2.2 4 7.5h16L12 2.2z" />
      <path d="M6 10.6v8M10 10.6v8M14 10.6v8M18 10.6v8" />
      <path d="M3 21.8h18" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8.5" ry="3" />
      <path d="M3.5 5v14c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3V5" />
      <path d="M3.5 12c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3" />
    </>
  ),
  // a globe: the equator and one meridian
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2c2.6 2.7 4 6.2 4 10s-1.4 7.3-4 10c-2.6-2.7-4-6.2-4-10s1.4-7.3 4-10z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  plane: (
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  ),
  // a document with a small magnifying glass over its corner
  fileSearch: (
    <>
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M4.3 21a2 2 0 0 0 1.7 1h12a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v3.5" />
      <circle cx="5.5" cy="14" r="3" />
      <path d="m9.5 18-1.9-1.9" />
    </>
  ),
  // the letters "in", drawn in outline
  linkedin: (
    <>
      <circle cx="5.2" cy="4.9" r="2.2" />
      <rect x="2.9" y="8.9" width="4.6" height="12.4" />
      <path d="M10.3 8.9h4.2v1.5c.7-1.1 1.9-1.8 3.2-1.8 2.3 0 3.6 1.7 3.6 4.4v8.3h-4.2v-6.9c0-1.1-.5-1.7-1.3-1.7s-1.3.6-1.3 1.7v6.9h-4.2z" />
    </>
  ),
};

const LineIcon = ({ name, className = "", strokeWidth = 1.4 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
    {ICONS[name] ?? ICONS.shield}
  </svg>
);

export default LineIcon;
