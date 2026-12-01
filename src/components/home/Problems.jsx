import fs from "node:fs";
import path from "node:path";
import ProblemsSection from "./problems/ProblemsSection";
import { isRemote } from "./shared/images";
import { PROBLEMS, PROBLEMS_HEADING } from "@/config/problems";

// a photo is usable if it is a web address, or a file that exists under /public
const available = (image) => isRemote(image) || fs.existsSync(path.join(process.cwd(), "public", image));

/**
 * Second section of the home page. This part runs on the server: it checks
 * which photos can actually be shown, so a card whose photo file has not
 * been added yet gets the placeholder artwork instead of a broken image.
 */
const Problems = () => {
  const items = PROBLEMS.map((item) => ({
    ...item,
    image: item.image && available(item.image) ? item.image : null,
  }));

  return <ProblemsSection heading={PROBLEMS_HEADING} items={items} />;
};

export default Problems;
