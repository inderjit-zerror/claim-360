import fs from "node:fs";
import path from "node:path";
import FaqSection from "./faq/FaqSection";
import { FAQS, FAQ_CONTACT, FAQ_HEADING } from "@/config/faqs";

/**
 * Eighth section of the home page: frequently asked questions. This part
 * runs on the server: it checks that the small portrait actually exists
 * under /public, so a missing file is simply left out instead of showing a
 * broken image.
 */
const Faqs = () => {
  const found = fs.existsSync(path.join(process.cwd(), "public", FAQ_CONTACT.image));

  return <FaqSection heading={FAQ_HEADING} faqs={FAQS} contact={{ ...FAQ_CONTACT, image: found ? FAQ_CONTACT.image : null }} />;
};

export default Faqs;
