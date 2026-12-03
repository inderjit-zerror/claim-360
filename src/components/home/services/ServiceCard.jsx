import { Link } from "next-view-transitions";
import { RiCornerDownRightLine } from "@remixicon/react";
import ServiceIcon from "./ServiceIcon";
import styles from "./services.module.css";

/**
 * One frosted-glass service card: the title at the top, a large icon in the
 * middle and a few words at the bottom. Under the pointer the icon and the
 * words lift and the "Explore Service" link appears.
 *
 * Used by the carousel (ServicesSection.jsx) and by the grid on the Services
 * page. It takes its sizes from the variables on the section around it (see
 * .section in services.module.css), so it must sit inside one.
 */
const ServiceCard = ({ service }) => (
  <Link href={service.href} className={styles.card}>
    <h3 className="px-[1.5rem] pt-[3.5rem] text-[1.5rem] font-medium leading-[1.25] tracking-[-0.01em] lg:text-[1.667rem]">{service.title}</h3>
    <ServiceIcon name={service.icon} className={styles.icon} />
    <p className={`${styles.copy} text-[1.15rem] leading-[1.5] lg:text-[1.22rem]`}>{service.text}</p>
    <span className={`${styles.more} flex items-center justify-center gap-[0.6rem] text-[1.2rem] font-medium leading-none text-gold`}>
      <RiCornerDownRightLine aria-hidden className="size-[1.15rem]" />
      Explore Service
    </span>
  </Link>
);

export default ServiceCard;
