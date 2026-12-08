import FaqHelp from "@/components/faq/FaqHelp";
import { FAQ_PAGE_ASIDE, FAQ_PAGE_HERO, FAQ_TOPICS } from "@/config/faqPage";
import { createPageMetadata } from "@/lib/seo";

// Every question, grouped by topic. The words are in src/config/faqPage.js.
const FaqPage = () => {
  return <FaqHelp hero={FAQ_PAGE_HERO} aside={FAQ_PAGE_ASIDE} topics={FAQ_TOPICS} />;
};

export default FaqPage;

export async function generateMetadata() {
  return createPageMetadata("/faq");
}
