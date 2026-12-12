import Audience from "@/components/home/Audience";
import Faqs from "@/components/home/Faqs";
import HeroContent from "@/components/home/HeroContent";
import Problems from "@/components/home/Problems";
import Process from "@/components/home/Process";
import Testimonials from "@/components/home/Testimonials";
import Why from "@/components/home/Why";
import HeroV3 from "@/components/home-v3/HeroV3";
import ServicesV3 from "@/components/home-v3/ServicesV3";
import { createMetadata } from "@/lib/seo";

/**
 * The home page again, with the third version of the 3D: the same kind of
 * 3D as the home page (ribbons in the hero and footer, a glass sphere behind
 * the services), redrawn with shapes, motion and details of our own.
 * Everything that is not 3D is the very same component the home page uses,
 * so the addresses can be compared side by side:
 *
 *   /         first version  (ribbons, glass sphere)
 *   /home-v2  second version (field of rupee coins, engraved glass seal)
 *   /home-v3  third version  (two-tone silk ribbons and lotus, glass globe)
 *
 * The new 3D lives in src/components/home-v3.
 */
const HomeV3Page = () => {
  return (
    <>
      <HeroV3>
        <HeroContent />
      </HeroV3>

      <Problems />

      <ServicesV3 />

      <Process />

      <Why />

      <Audience />

      <Testimonials />

      <Faqs />
    </>
  );
};

export default HomeV3Page;

// a page for comparing designs: kept out of search engines
export async function generateMetadata() {
  return createMetadata({ title: "Home (3D version 3)", path: "/home-v3", noIndex: true });
}
