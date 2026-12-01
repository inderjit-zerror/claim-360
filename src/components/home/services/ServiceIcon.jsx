// Large hairline icons for the service cards, drawn on a 48 x 48 grid.
// The stroke keeps the same thickness on screen whatever size the icon is.

const ICONS = {
  bank: (
    <>
      <path d="M6.5 18.2 24 7.5l17.5 10.7V21h-35z" />
      <circle cx="24" cy="14.8" r="1.15" fill="currentColor" stroke="none" />
      <rect x="10.5" y="21" width="6" height="14.5" />
      <rect x="21" y="21" width="6" height="14.5" />
      <rect x="31.5" y="21" width="6" height="14.5" />
      <path d="M8.5 35.5h31l3 5.5h-37z" />
    </>
  ),
  plane: (
    <path
      transform="rotate(45 24 24)"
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
  scales: (
    <>
      <path d="M24 7.5v33M15.5 40.5h17M9.5 13.5h29" />
      <path d="M12.5 13.5 6.8 27M12.5 13.5 18.2 27M5.5 27h14a7 5.2 0 0 1-14 0z" />
      <path d="M35.5 13.5 29.8 27M35.5 13.5 41.2 27M28.5 27h14a7 5.2 0 0 1-14 0z" />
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
