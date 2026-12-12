"use client";

import ServicesSection from "@/components/home/services/ServicesSection";
import { HOW_IT_WORKS, SERVICES, SERVICES_CTA, SERVICES_HEADING } from "@/config/services";
import SealBackdrop from "./services/SealBackdrop";

/**
 * Third section of /home-v2: the very same services carousel and "How it
 * works" introduction as the home page (home/Services.jsx), over the second
 * version of the 3D backdrop: the engraved glass seal in place of the sphere.
 */
const ServicesV2 = () => <ServicesSection heading={SERVICES_HEADING} cta={SERVICES_CTA} services={SERVICES} how={HOW_IT_WORKS} backdrop={SealBackdrop} />;

export default ServicesV2;
