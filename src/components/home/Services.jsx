import ServicesSection from "./services/ServicesSection";
import { HOW_IT_WORKS, SERVICES, SERVICES_CTA, SERVICES_HEADING } from "@/config/services";

/**
 * Third section of the home page: the services carousel and the "How it
 * works" introduction, over the 3D glass sphere. The copy lives in
 * src/config/services.js.
 */
const Services = () => <ServicesSection heading={SERVICES_HEADING} cta={SERVICES_CTA} services={SERVICES} how={HOW_IT_WORKS} />;

export default Services;
