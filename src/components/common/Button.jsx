import { Link } from "next-view-transitions";

const BASE =
  "inline-flex h-[3.8rem] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[1.9rem] font-sans text-[1.2rem] font-medium leading-none outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/60";

const VARIANTS = {
  gold: "bg-gold text-navy hover:bg-gold-light",
  glass: "border border-white/[0.16] bg-white/[0.11] text-white hover:bg-white/[0.2]",
  white: "bg-white text-navy hover:bg-gold",
  navy: "bg-navy text-white hover:bg-[#16264a]",
  // white with a hairline border, for white backgrounds
  outline: "border border-[#e4e7ec] bg-white text-navy hover:border-[#d9d2bd] hover:bg-[#f6f1e2]",
};

/**
 * Pill button. Renders a link when `href` is given, otherwise a <button>.
 * variant: "gold" (default) | "glass" | "white" | "navy" | "outline"
 */
const Button = ({ href, variant = "gold", className = "", children, ...rest }) => {
  const classes = `${BASE} ${VARIANTS[variant] ?? VARIANTS.gold} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
};

export default Button;
