// Contact page ("Free Consultation") content.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.

import { SERVICES } from "./services";

export const CONTACT_HERO = {
  tag: "Contact us",
  lines: [["Every", { accent: "Recovery" }, "starts"], ["with a", { accent: "conversation." }]],
};

// "Reach us directly", bottom left.
//
// icon: "phone" or "mail" (see ICONS in components/contact/ContactHero.jsx)
// href: what a click does: tel: starts a call, mailto: opens an email
export const CONTACT_DIRECT = {
  title: "Reach us directly",
  items: [
    { id: "phone", icon: "phone", label: "Phone number", value: "+91 991 003 5050", href: "tel:+919910035050" },
    { id: "email", icon: "mail", label: "Email address", value: "enquiries@claim360.in", href: "mailto:enquiries@claim360.in" },
  ],
};

// The form on the white card.
//
// WHERE THE ENQUIRIES GO
// The form sends each enquiry to the web address in the environment variable
// NEXT_PUBLIC_ENQUIRY_ENDPOINT (put it in .env.local, and in the hosting's
// settings), as described in lib/enquiry.js. Until that is set nothing can be
// sent, and the form says so instead of pretending: it shows the `failure`
// words below with the phone number and email address.
//
// services: the choices under "Service / Inquiry Type". They follow the
//           services in config/services.js, plus the ones added here.
// NOTE: the design's email placeholder reads "eaxmple@gmail.com"; the
// spelling is corrected here.
export const CONTACT_FORM = {
  title: "Tell us about your case",
  endpoint: process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT || "",
  fields: {
    name: { label: "Full name", placeholder: "Your name" },
    phone: { label: "Phone number", placeholder: "(123) 456 - 7890" },
    email: { label: "Email address", placeholder: "example@gmail.com" },
    service: { label: "Service / Inquiry Type", placeholder: "Select a service" },
    message: { label: "Message", placeholder: "Company name, approximate amount, what happened…" },
  },
  services: [...SERVICES.map((service) => service.title), "Not sure yet"],
  // the tick box: the words before the link, the link, and what follows it
  consent: {
    before: "I agree to be contacted about my enquiry and have read the",
    link: { label: "Privacy Policy", href: "/privacy-policy" },
    after: ".",
  },
  submit: "Request Consultation",
  sending: "Sending…",
  note: "Our team will review your case and get back to you within 24 hours.",
  // what is said under a box that was filled in wrongly or left empty
  errors: {
    name: "Please enter your full name.",
    phone: "Please enter a phone number we can reach you on.",
    email: "This email address does not look right.",
    message: "Please tell us a little about your case.",
    consent: "Please tick this box so that we may contact you.",
  },
  // shown in place of the form once an enquiry has been sent
  // ({name} becomes the visitor's first name)
  success: {
    title: "Thank you, {name}.",
    text: "Your enquiry is with our team. We will review your case and get back to you within 24 hours.",
    again: "Send another enquiry",
  },
  // shown above the button when an enquiry could not be sent
  failure: "Sorry, your enquiry could not be sent. Please try again in a moment, or reach us directly:",
};
