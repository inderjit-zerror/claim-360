import FaqSection from "@/components/home/faq/FaqSection";
import ServicesGrid from "@/components/services/ServicesGrid";
import ServicesHero from "@/components/services/ServicesHero";
import WhoWeHelp from "@/components/services/WhoWeHelp";
import { FAQ_HEADING } from "@/config/faqs";
import { SERVICES, SERVICES_HEADING } from "@/config/services";
import { SERVICES_AUDIENCE, SERVICES_FAQS, SERVICES_FAQ_CONTACT, SERVICES_HERO } from "@/config/servicesPage";
import { createPageMetadata } from "@/lib/seo";

const ServicesPage = () => {
  return (
    <>
      <ServicesHero hero={SERVICES_HERO} />
      {/* the same six services as the home page's carousel, here as a grid */}
      <ServicesGrid heading={SERVICES_HEADING} services={SERVICES} />
      <WhoWeHelp audience={SERVICES_AUDIENCE} />
      {/* the home page's FAQ block, with one more question and less space under it */}
      <FaqSection heading={FAQ_HEADING} faqs={SERVICES_FAQS} contact={SERVICES_FAQ_CONTACT} className="lg:pb-[4.22rem]!" />
    </>
  );
};

export default ServicesPage;

export async function generateMetadata() {
  return createPageMetadata("/services");
}
