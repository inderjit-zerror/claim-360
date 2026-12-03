"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { RiArrowRightLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import RevealWords from "../shared/RevealWords";
import SectionTag from "../shared/SectionTag";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";
import styles from "./faq.module.css";

/**
 * Frequently asked questions: the tag and a small "talk to us" block on the
 * left, the heading and the list of questions on the right. Every answer
 * starts shut. One is open at a time: clicking a question opens it and
 * closes the one that was open, and clicking the open question closes it
 * again.
 *
 * defaultOpen: a question to show open when the page loads, counting from 0
 *              (leave it out for none)
 * className:   extra classes for the white panel, for a page whose design
 *              spaces it differently
 *
 * The white panel has rounded bottom corners. The footer starts underneath
 * them, so its dark 3D background is what shows in the corners.
 */
const FaqSection = ({ heading, faqs, contact, defaultOpen = -1, className = "" }) => {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(defaultOpen); // which question is open, or -1 for none

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  return (
    <section ref={rootRef} id="faqs" aria-labelledby="faqs-heading" className="relative z-10 font-sans text-navy">
      <div className={`rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[4.5rem] pt-[3.5rem] lg:px-[4.1rem] lg:pb-[6.94rem] lg:pt-[5.8rem] ${className}`}>
        <div className="grid gap-y-[1.75rem] lg:grid-cols-[37.8fr_62.2fr] lg:grid-rows-[auto_1fr] lg:gap-y-0">
          <div className="lg:pt-[0.95rem]">
            <SectionTag>{heading.tag}</SectionTag>
          </div>

          {/* heading and questions: the right-hand column, both rows */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <h2 id="faqs-heading" data-reveal="" className="text-[2.35rem] font-medium leading-[1.14] tracking-[-0.02em] lg:text-[3.333rem]">
              <RevealWords lines={heading.lines} />
            </h2>

            <div data-reveal="" className={`${reveal.reveal} mt-[2.5rem] border-t border-[#edeff3] lg:mt-[4.16rem]`} style={{ "--delay": "0.15s" }}>
              {faqs.map((faq, index) => {
                const isOpen = index === open;
                return (
                  <div key={faq.id} className="border-b border-[#edeff3]">
                    <h3>
                      <button
                        type="button"
                        id={`faq-${faq.id}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-${faq.id}-answer`}
                        onClick={() => setOpen(isOpen ? -1 : index)}
                        className="flex w-full items-center justify-between gap-[1.5rem] pb-[0.62rem] pt-[1.5rem] text-left text-[1.2rem] font-medium leading-[1.3] tracking-[-0.01em] outline-none focus-visible:underline lg:pt-[1.73rem] lg:text-[1.389rem]"
                      >
                        {faq.question}
                        <span aria-hidden data-open={isOpen} className={styles.plus} />
                      </button>
                    </h3>
                    <div id={`faq-${faq.id}-answer`} role="region" aria-labelledby={`faq-${faq.id}`} data-open={isOpen} className={styles.panel}>
                      <div className={styles.inner}>
                        <p className={`${styles.answer} max-w-[42.4rem] pb-[0.62rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.22rem]`}>{faq.answer}</p>
                      </div>
                    </div>
                    {/* the rest of the row's bottom padding, below the answer when there is one */}
                    <div aria-hidden className="h-[0.88rem] lg:h-[1.11rem]" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* "talk to us": sits at the foot of the left column, level with the last question */}
          <div data-reveal="" className={`${reveal.reveal} mt-[1.5rem] lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-end`}>
            {contact.image ? (
              <div className="relative size-[11rem] overflow-hidden rounded-[0.45rem] bg-[#e9edf2] lg:size-[13.99rem]">
                <Image src={contact.image} alt={contact.alt} fill sizes="14rem" className="object-cover" />
              </div>
            ) : null}
            <p className="mt-[1.1rem] text-[1.25rem] font-medium leading-[1.43] tracking-[-0.01em] lg:text-[1.389rem]">
              {contact.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <Button href={contact.cta.href} variant="navy" className="mt-[1.6rem] gap-[0.7rem]">
              {contact.cta.label}
              <RiArrowRightLine aria-hidden className="size-[1.2rem]" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
