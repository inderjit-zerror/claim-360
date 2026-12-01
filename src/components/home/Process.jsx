import fs from "node:fs";
import path from "node:path";
import ProcessSection from "./process/ProcessSection";
import { PROCESS_STEPS } from "@/config/process";

// a photo is usable if it is a web address, or a file that exists under /public
const available = (image) => /^https?:\/\//.test(image) || fs.existsSync(path.join(process.cwd(), "public", image));

/**
 * Fourth section of the home page: the "How it works" steps. This part runs
 * on the server: it checks which photos can actually be shown, so a step
 * whose photo file has not been added yet gets the placeholder artwork
 * instead of a broken image.
 */
const Process = () => {
  const steps = PROCESS_STEPS.map((step) => ({
    ...step,
    image: step.image && available(step.image) ? step.image : null,
  }));

  return <ProcessSection steps={steps} />;
};

export default Process;
