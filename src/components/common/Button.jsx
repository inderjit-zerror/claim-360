import { Link } from "next-view-transitions";

const BASE =
  "inline-flex h-[3.9rem] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[2rem] font-sans text-[1.28rem] font-medium leading-none outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/60";

const VARIANTS = {
  gold: "bg-gold text-navy hover:bg-gold-light",
  glass: "border border-white/[0.16] bg-white/[0.11] text-white backdrop-blur-sm hover:bg-white/[0.2]",
  white: "bg-white text-navy hover:bg-gold",
};

/**
 * Pill button. Renders a link when `href` is given, otherwise a <button>.
 * variant: "gold" (default) | "glass" | "white"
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
