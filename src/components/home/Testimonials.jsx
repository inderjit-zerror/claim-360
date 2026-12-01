import fs from "node:fs";
import path from "node:path";
import TestimonialsSection from "./testimonials/TestimonialsSection";
import { isRemote } from "./shared/images";
import { TESTIMONIALS, TESTIMONIALS_HEADING } from "@/config/testimonials";

// a photo is usable if it is a web address, or a file that exists under /public
const available = (image) => isRemote(image) || fs.existsSync(path.join(process.cwd(), "public", image));

/**
 * Seventh section of the home page: client testimonials. This part runs on
 * the server: it checks which photos can actually be shown, so a testimonial
 * whose photo file is missing gets a plain panel instead of a broken image.
 */
const Testimonials = () => {
  const items = TESTIMONIALS.map((item) => ({
    ...item,
    image: item.image && available(item.image) ? item.image : null,
  }));

  return <TestimonialsSection heading={TESTIMONIALS_HEADING} items={items} />;
};

export default Testimonials;
