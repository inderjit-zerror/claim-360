/**
 * Claim 360 logo: round emblem plus the serif wordmark.
 *
 * The emblem is drawn here as a stand-in. If you have the real logo file,
 * swap the <svg> for it (or for an <Image>) and keep the wordmark as is.
 *
 * className: the colour of the wordmark, white unless told otherwise (the
 * header passes "text-navy" on pages that open on white).
 */
const Logo = ({ className = "text-white" }) => {
  return (
    <span className={`flex items-center gap-[0.67rem] ${className}`}>
      <svg viewBox="0 0 40 40" className="size-[2.73rem] shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="20" fill="#1c305e" />
        {/* open ring, solid over the top and dotted where it trails off */}
        <path d="M27.2 9.1A13 13 0 1 0 9.2 27.3" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M9.9 28.2A13 13 0 0 0 21.6 32.9" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" strokeDasharray="0.2 1.7" />
        <text x="24.4" y="19.4" textAnchor="middle" fill="#fff" fontFamily="var(--font-wordmark), serif" fontSize="3.6" fontWeight="500" letterSpacing="0.15">
          CLAIM
        </text>
        <text x="24.4" y="23.9" textAnchor="middle" fill="#fff" fontFamily="var(--font-wordmark), serif" fontSize="4.4" fontWeight="300">
          360
        </text>
      </svg>

      <span className="flex items-baseline font-serif leading-none lining-nums">
        <span className="text-[1.57rem] font-medium">CLAIM</span>
        <span className="text-[2.08rem] font-light tracking-[0.03em]">360</span>
      </span>
    </span>
  );
};

export default Logo;
