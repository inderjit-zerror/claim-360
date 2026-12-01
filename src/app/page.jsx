import Audience from "@/components/home/Audience";
import Faqs from "@/components/home/Faqs";
import Hero from "@/components/home/Hero";
import HeroContent from "@/components/home/HeroContent";
import Problems from "@/components/home/Problems";
import Process from "@/components/home/Process";
import Services from "@/components/home/Services";
import Testimonials from "@/components/home/Testimonials";
import Why from "@/components/home/Why";
import { createPageMetadata } from "@/lib/seo";

const HomePage = () => {
  return (
    <>
      <Hero>
        <HeroContent />
      </Hero>

      <Problems />

      <Services />

      <Process />

      <Why />

      <Audience />

      <Testimonials />

      <Faqs />
    </>
  );
};

export default HomePage;

export async function generateMetadata() {
  return createPageMetadata("/");
}
