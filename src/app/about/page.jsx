import AboutHero from "@/components/about/AboutHero";
import ClientExperience from "@/components/about/ClientExperience";
import Journey from "@/components/about/Journey";
import Purpose from "@/components/about/Purpose";
import Team from "@/components/about/Team";
import Values from "@/components/about/Values";
import WhoWeAre from "@/components/about/WhoWeAre";
import ServicesSection from "@/components/home/services/ServicesSection";
import { ABOUT_EXPERIENCE, ABOUT_HERO, ABOUT_INTRO, ABOUT_JOURNEY, ABOUT_PURPOSE, ABOUT_TEAM, ABOUT_VALUES } from "@/config/about";
import { SERVICES, SERVICES_CTA, SERVICES_HEADING } from "@/config/services";
import { createPageMetadata } from "@/lib/seo";

const AboutPage = () => {
  return (
    <>
      <AboutHero hero={ABOUT_HERO} />
      <WhoWeAre intro={ABOUT_INTRO} />
      <Purpose purpose={ABOUT_PURPOSE} />
      {/* the services carousel from the home page, with the values under it */}
      <ServicesSection heading={SERVICES_HEADING} cta={SERVICES_CTA} services={SERVICES}>
        <Values values={ABOUT_VALUES} />
      </ServicesSection>
      <Journey journey={ABOUT_JOURNEY} />
      <ClientExperience experience={ABOUT_EXPERIENCE} />
      <Team team={ABOUT_TEAM} />
    </>
  );
};

export default AboutPage;

export async function generateMetadata() {
  return createPageMetadata("/about");
}
