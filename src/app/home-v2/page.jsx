import Audience from "@/components/home/Audience";
import Faqs from "@/components/home/Faqs";
import HeroContent from "@/components/home/HeroContent";
import Problems from "@/components/home/Problems";
import Process from "@/components/home/Process";
import Testimonials from "@/components/home/Testimonials";
import Why from "@/components/home/Why";
import HeroV2 from "@/components/home-v2/HeroV2";
import ServicesV2 from "@/components/home-v2/ServicesV2";
import { createMetadata } from "@/lib/seo";

/**
 * The home page again, with the second version of the 3D: our own shapes,
 * motion and details in place of the ones the first version borrowed.
 * Everything that is not 3D is the very same component the home page uses,
 * so the two addresses can be compared side by side:
 *
 *   /         first version  (ribbons, glass sphere)
 *   /home-v2  second version (field of rupee coins, engraved glass seal)
 *
 * The new 3D lives in src/components/home-v2.
 */
const HomeV2Page = () => {
  return (
    <>
      <HeroV2>
        <HeroContent />
      </HeroV2>

      <Problems />

      <ServicesV2 />

      <Process />

      <Why />

      <Audience />

      <Testimonials />

      <Faqs />
    </>
  );
};

export default HomeV2Page;

// a page for comparing designs: kept out of search engines
export async function generateMetadata() {
  return createMetadata({ title: "Home (3D version 2)", path: "/home-v2", noIndex: true });
}
