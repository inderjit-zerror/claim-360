"use client";

import ServicesSection from "@/components/home/services/ServicesSection";
import { HOW_IT_WORKS, SERVICES, SERVICES_CTA, SERVICES_HEADING } from "@/config/services";
import GyroBackdrop from "./services/GyroBackdrop";

/**
 * Third section of /home-v3: the very same services carousel and "How it
 * works" introduction as the home page (home/Services.jsx), over the third
 * version of the 3D backdrop: a glass globe with a gyroscope inside it, in
 * place of the honeycomb sphere and its stack of hoops.
 */
const ServicesV3 = () => <ServicesSection heading={SERVICES_HEADING} cta={SERVICES_CTA} services={SERVICES} how={HOW_IT_WORKS} backdrop={GyroBackdrop} />;

export default ServicesV3;
