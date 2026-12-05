"use client";

import { useId, useRef, useState } from "react";
import { Link } from "next-view-transitions";
import { RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import { sendEnquiry } from "@/lib/enquiry";
import styles from "./consultationForm.module.css";

const EMPTY = { name: "", phone: "", email: "", service: "", message: "", consent: false, website: "" };
// the order the boxes come in, so the first wrong one can be put in focus
const ORDER = ["name", "phone", "email", "message", "consent"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// a phone number, from India or abroad: digits with the usual + ( ) - . and spaces
const PHONE = /^[+\d][\d\s().-]*$/;

// What is wrong with what was typed: { name: "Please enter...", ... }.
// An empty object means everything is fine.
const check = (values, words) => {
  const wrong = {};
  const digits = values.phone.replace(/\D/g, "").length;
  if (values.name.trim().length < 2) wrong.name = words.name;
  if (!PHONE.test(values.phone.trim()) || digits < 7 || digits > 15) wrong.phone = words.phone;
  if (values.email.trim() && !EMAIL.test(values.email.trim())) wrong.email = words.email;
  if (!values.message.trim()) wrong.message = words.message;
  if (!values.consent) wrong.consent = words.consent;
  return wrong;
};

const LABEL = "block text-[1.15rem] font-medium leading-[1.2] text-navy lg:text-[1.25rem]";
// 16px on phones: an iPhone zooms the page in on any smaller box you type in
const BOX = `${styles.control} mt-[0.65rem] block w-full rounded-[0.55rem] border border-[#e6e9ef] bg-white px-[1.1rem] text-[16px] text-navy outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[#6b7382] focus:border-navy/50 focus:ring-[3px] focus:ring-navy/[0.08] aria-[invalid=true]:border-[#d2584f] lg:px-[1.39rem] lg:text-[1.18rem]`;
const ERROR = "mt-[0.45rem] text-[0.97rem] leading-[1.35] text-[#b3261e]";

// the gold star after the name of a box that must be filled in
const Star = () => (
  <span aria-hidden className="text-gold">
    {" "}
    *
  </span>
);

/**
 * The consultation form on the contact page's white card.
 *
 * It checks what was typed when "Request Consultation" is pressed, says what
 * is missing under the box concerned, and then sends the enquiry (see
 * lib/enquiry.js). Once it is sent the form makes way for a thank-you; if it
 * cannot be sent, the form stays as it was, with a message and the phone
 * number and email address to use instead.
 *
 * form:   the words, the choices and the address to send to (CONTACT_FORM in
 *         config/contact.js)
 * direct: the phone number and email address shown when sending fails
 */
const ConsultationForm = ({ form, direct }) => {
  const id = useId();
  const bodyRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // "idle" | "sending" | "sent" | "failed"
  const [status, setStatus] = useState("idle");
  // how tall the form was, so the card keeps its size for the thank-you
  const [height, setHeight] = useState(0);

  const set = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    // a box being put right loses its message straight away
    if (errors[name]) setErrors(({ [name]: _gone, ...rest }) => rest);
  };
  const onChange = (event) => set(event.target.name, event.target.type === "checkbox" ? event.target.checked : event.target.value);

  // what a box needs to be tied to its message for a screen reader
  const tie = (name) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });
  const message = (name) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className={ERROR}>
        {errors[name]}
      </p>
    ) : null;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    const wrong = check(values, form.errors);
    setErrors(wrong);
    const first = ORDER.find((name) => wrong[name]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      // "website" is a box no person can see: only a spam robot fills it in,
      // and its enquiry is quietly dropped
      if (!values.website) {
        await sendEnquiry(form.endpoint, {
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          service: values.service,
          message: values.message.trim(),
          consent: true,
          page: window.location.pathname,
          sentAt: new Date().toISOString(),
        });
      }
      setHeight(bodyRef.current?.offsetHeight ?? 0);
      setStatus("sent");
    } catch (error) {
      console.warn("The enquiry was not sent:", error);
      setStatus("failed");
    }
  };

  const startAgain = () => {
    setValues(EMPTY);
    setErrors({});
    setStatus("idle");
  };

  if (status === "sent") {
    const firstName = values.name.trim().split(/\s+/)[0];
    return (
      <div role="status" className="flex flex-col items-center justify-center text-center" style={{ minHeight: height || undefined }}>
        <span aria-hidden className="flex size-[4.6rem] items-center justify-center rounded-full bg-[#f6f1e2] text-gold">
          <RiCheckLine className="size-[2.3rem]" />
        </span>
        <h2 className="mt-[1.6rem] text-[1.8rem] font-medium leading-[1.2] tracking-[-0.02em] text-[#131314] lg:text-[2.222rem]">{form.success.title.replace("{name}", firstName)}</h2>
        <p className="mt-[0.9rem] max-w-[27rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.215rem]">{form.success.text}</p>
        <Button variant="outline" onClick={startAgain} className="mt-[2rem] h-[3.5rem]! px-[1.7rem]! text-[1.11rem]! focus-visible:ring-navy/40!">
          {form.success.again}
        </Button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <div ref={bodyRef}>
      <h2 id={`${id}-title`} className="text-[1.8rem] font-medium leading-[1.2] tracking-[-0.02em] text-[#131314] lg:text-[2.222rem]">
        {form.title}
      </h2>

      {/* the browser's own pop-up messages are switched off (noValidate): the form shows its own */}
      <form noValidate aria-labelledby={`${id}-title`} onSubmit={onSubmit} className="mt-[1.7rem] lg:mt-[2.25rem]">
        <div className="grid gap-x-[1rem] gap-y-[1.5rem] sm:grid-cols-2 lg:gap-y-[1.9rem]">
          <div>
            <label htmlFor={`${id}-name`} className={LABEL}>
              {form.fields.name.label}
              <Star />
            </label>
            <input {...tie("name")} type="text" required autoComplete="name" placeholder={form.fields.name.placeholder} value={values.name} onChange={onChange} className={`${BOX} h-[3.9rem]`} />
            {message("name")}
          </div>

          <div>
            <label htmlFor={`${id}-phone`} className={LABEL}>
              {form.fields.phone.label}
              <Star />
            </label>
            <input
              {...tie("phone")}
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              placeholder={form.fields.phone.placeholder}
              value={values.phone}
              onChange={onChange}
              className={`${BOX} h-[3.9rem]`}
            />
            {message("phone")}
          </div>

          <div>
            <label htmlFor={`${id}-email`} className={LABEL}>
              {form.fields.email.label}
            </label>
            <input
              {...tie("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={form.fields.email.placeholder}
              value={values.email}
              onChange={onChange}
              className={`${BOX} h-[3.9rem]`}
            />
            {message("email")}
          </div>

          <div>
            <label htmlFor={`${id}-service`} className={LABEL}>
              {form.fields.service.label}
            </label>
            <div className="relative">
              {/* grey, like a placeholder, until a service is picked */}
              <select {...tie("service")} value={values.service} onChange={onChange} className={`${BOX} ${styles.select} h-[3.9rem] cursor-pointer pr-[3rem] ${values.service ? "" : "text-[#6b7382]"}`}>
                <option value="">{form.fields.service.placeholder}</option>
                {form.services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
              <RiArrowDownSLine aria-hidden className="pointer-events-none absolute right-[1rem] top-1/2 mt-[0.325rem] size-[1.5rem] -translate-y-1/2 text-[#3d4350]" />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor={`${id}-message`} className={LABEL}>
              {form.fields.message.label}
              <Star />
            </label>
            {/* data-lenis-prevent: the mouse wheel scrolls a long message, not the page */}
            <textarea
              {...tie("message")}
              required
              data-lenis-prevent=""
              placeholder={form.fields.message.placeholder}
              value={values.message}
              onChange={onChange}
              className={`${BOX} h-[9rem] resize-none py-[1.05rem] leading-[1.45]`}
            />
            {message("message")}
          </div>
        </div>

        {/* hidden from people and from screen readers; see onSubmit */}
        <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
          </label>
        </div>

        <div className="mt-[1.2rem]">
          <div className="flex items-start gap-[0.8rem] lg:gap-[1rem]">
            <input {...tie("consent")} type="checkbox" required checked={values.consent} onChange={onChange} className={`${styles.tick} mt-[0.17rem]`} />
            <label htmlFor={`${id}-consent`} className="cursor-pointer text-[0.97rem] leading-[1.4] text-[#60697b]">
              {form.consent.before}{" "}
              <Link href={form.consent.link.href} className="text-navy underline decoration-navy/30 underline-offset-2 outline-none transition-colors duration-200 hover:decoration-navy focus-visible:decoration-navy">
                {form.consent.link.label}
              </Link>
              {form.consent.after}
            </label>
          </div>
          {message("consent")}
        </div>

        {status === "failed" ? (
          <p role="alert" className="mt-[1.4rem] rounded-[0.55rem] border border-[#f0cfcb] bg-[#fdf3f2] px-[1.1rem] py-[0.9rem] text-[1.04rem] leading-[1.45] text-[#8c1d18]">
            {form.failure}{" "}
            {direct.items.map((item, index) => (
              <span key={item.id}>
                {index ? " · " : ""}
                <a href={item.href} className="whitespace-nowrap font-medium underline underline-offset-2">
                  {item.value}
                </a>
              </span>
            ))}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="gold"
          disabled={sending}
          aria-busy={sending}
          className="mt-[1.7rem] h-[3.9rem]! w-full text-[1.2rem]! focus-visible:ring-navy/40! focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 lg:mt-[2.29rem] lg:text-[1.29rem]!"
        >
          {sending ? form.sending : form.submit}
        </Button>
        <p className="mt-[1.06rem] text-[0.97rem] leading-[1.4] text-[#555f72]">{form.note}</p>
      </form>
    </div>
  );
};

export default ConsultationForm;
