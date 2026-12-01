import fs from "node:fs";
import path from "node:path";
import AudienceSection from "./audience/AudienceSection";
import { AUDIENCE_HEADING, AUDIENCE_IMAGE, AUDIENCE_LIST } from "@/config/audience";

/**
 * Sixth section of the home page: "Who we help". This part runs on the
 * server: it checks that the picture actually exists under /public, so a
 * missing file gives the placeholder artwork instead of a broken image.
 */
const Audience = () => {
  const found = fs.existsSync(path.join(process.cwd(), "public", AUDIENCE_IMAGE.src));

  return <AudienceSection heading={AUDIENCE_HEADING} list={AUDIENCE_LIST} image={found ? AUDIENCE_IMAGE : null} />;
};

export default Audience;
