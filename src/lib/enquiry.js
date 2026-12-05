// Sends one enquiry from the consultation form (components/contact).
//
// The enquiry goes out as JSON, in a POST request, to `endpoint`:
//
//   { name, phone, email, service, message, consent, page, sentAt }
//
// Any service that accepts that works: a form service, a CRM's web hook, or
// an API route of your own that emails the team. Anything but a 2xx answer
// counts as "not sent", and the form then tells the visitor so.
//
// To deliver enquiries some other way, this is the one function to change.

const TIMEOUT = 15000; // give up after 15 seconds

export async function sendEnquiry(endpoint, enquiry) {
  if (!endpoint) throw new Error("No enquiry endpoint is set (NEXT_PUBLIC_ENQUIRY_ENDPOINT)");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(enquiry),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`The enquiry endpoint answered ${response.status}`);
  } finally {
    clearTimeout(timer);
  }
}
