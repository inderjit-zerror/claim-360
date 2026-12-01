import WhySection from "./why/WhySection";
import { WHY_HEADING, WHY_POINTS } from "@/config/why";

/**
 * Fifth section of the home page: "Why Claim 360". The copy lives in
 * src/config/why.js.
 */
const Why = () => <WhySection heading={WHY_HEADING} points={WHY_POINTS} />;

export default Why;
