import ContactHero from "@/components/contact/ContactHero";
import { CONTACT_DIRECT, CONTACT_FORM, CONTACT_HERO } from "@/config/contact";
import { createPageMetadata } from "@/lib/seo";

const ContactPage = () => {
  return (
    <>
      <ContactHero hero={CONTACT_HERO} direct={CONTACT_DIRECT} form={CONTACT_FORM} />
    </>
  );
};

export default ContactPage;

export async function generateMetadata() {
  return createPageMetadata("/contact");
}
