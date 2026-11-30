import Hero from "@/components/home/Hero";
import HeroContent from "@/components/home/HeroContent";
import { createPageMetadata } from "@/lib/seo";

const HomePage = () => {
  return (
    <>
      <Hero>
        <HeroContent />
      </Hero>

      {/* PLACEHOLDER: the hero is 200vh and needs a section after it to be
          scrolled all the way through. Replace this with the real next
          section; keep "relative z-10" and the negative top margin if you
          want its rounded corners to sit over the pinned 3D scene. */}
      <section className="relative z-10 -mt-8 min-h-screen rounded-t-[2rem] bg-white" />
    </>
  );
};

export default HomePage;

export async function generateMetadata() {
  return createPageMetadata("/");
}
