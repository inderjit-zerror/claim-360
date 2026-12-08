"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { RiArrowRightLine, RiSearchLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import accordion from "@/components/home/faq/faq.module.css";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import useSectionNav from "@/components/home/shared/useSectionNav";
import styles from "./faqHelp.module.css";

// the words a search looks through, in small letters
const haystack = (faq) => `${faq.question} ${faq.answer}`.toLowerCase();

const count = (topics) => topics.reduce((sum, topic) => sum + topic.faqs.length, 0);

/**
 * The FAQ page, on white.
 *
 * Top: a centred tag, heading, a line that counts the answers, and a search
 * box. Typing in the box narrows the questions below to the ones that hold
 * every word typed, in the question or in its answer.
 *
 * Under it, two columns. Left, narrow: the list of topics (a click glides to
 * that topic, and the topic being read is marked with a gold bar) and a
 * "talk to us" card. This column is sticky: it stays on screen while the
 * questions scroll past and lets go when they end. If the screen is too low
 * to show all of it, the photo on the card gets shorter so that the topics
 * and the button always fit. Right, wide: the questions, topic by topic.
 *
 * Every answer starts shut. One is open at a time: clicking a question opens
 * it and closes the one that was open, and clicking the open question closes
 * it again (the same accordion as the home page's, home/faq/faq.module.css).
 *
 * On phones and tablets there is one column: the topics as a row of labels
 * that can be swiped sideways, the questions, then the card.
 *
 * The white panel ends with rounded bottom corners and the footer is tucked
 * underneath (see TUCKED_UNDER in Footer.jsx). The site header lies over the
 * top (see OVER_LIGHT in Header.jsx), which is why the page starts with so
 * much padding.
 *
 * hero, aside, topics: FAQ_PAGE_HERO, FAQ_PAGE_ASIDE and FAQ_TOPICS from
 *                      src/config/faqPage.js
 */
const FaqHelp = ({ hero, aside, topics }) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null); // the id of the open question, or null for none

  // the topics and questions a search leaves; all of them when the box is empty
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = topics.map((topic) => ({ ...topic, faqs: topic.faqs.filter((faq) => words.every((word) => haystack(faq).includes(word))) })).filter((topic) => topic.faqs.length);
  const found = count(shown);

  const { current, go } = useSectionNav(shown.map((topic) => topic.id));

  const contact = aside.contact;
  const summary = hero.text.replace("{answers}", count(topics)).replace("{topics}", topics.length);

  return (
    <>
      <section aria-labelledby="faq-heading" className="relative z-10 font-sans text-navy">
        <div className="flex flex-col items-center bg-white px-[1.25rem] pb-[2.6rem] pt-[7.4rem] text-center lg:pb-[5rem] lg:pt-[9.84rem]">
          <SectionTag now>{hero.tag}</SectionTag>
          <h1 id="faq-heading" className={`${reveal.wordsNow} mt-[0.9rem] text-balance text-[2.35rem] font-medium leading-[1.14] tracking-[-0.02em] lg:mt-[1.05rem] lg:text-[3.333rem]`}>
            <RevealWords lines={hero.lines} />
          </h1>
          <p className={`${reveal.rise} mt-[1rem] max-w-[35rem] text-[1.15rem] leading-[1.48] text-[#4a5468] lg:mt-[1rem] lg:max-w-none lg:text-[1.215rem]`} style={{ "--delay": "0.3s" }}>
            {summary}{" "}
            <Link href={hero.talk.href} className="underline-offset-[0.25em] outline-none transition-colors duration-200 hover:text-navy hover:underline focus-visible:text-navy focus-visible:underline">
              {hero.talk.label}
            </Link>
          </p>

          <label
            className={`${reveal.rise} mt-[2.2rem] flex h-[3.8rem] w-full max-w-[31.9rem] cursor-text items-center gap-[0.8rem] rounded-full border border-[#efece3] bg-[#faf8f3] pl-[1.7rem] pr-[1.5rem] text-left transition-colors duration-200 focus-within:border-[#d9d2bd] lg:mt-[3.4rem] lg:h-[4.05rem] lg:pl-[2.1rem] lg:pr-[1.8rem]`}
            style={{ "--delay": "0.4s" }}
          >
            <span className="sr-only">Search the questions</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={hero.search}
              autoComplete="off"
              // 16px on phones: an iPhone zooms the page in on any smaller box you type in
              className={`${styles.search} h-full min-w-0 flex-1 bg-transparent text-[16px] leading-none text-navy outline-none placeholder:text-[#8a91a0] lg:text-[1.12rem]`}
            />
            <RiSearchLine aria-hidden className="size-[1.3rem] shrink-0 text-[#8a91a0]" />
          </label>
        </div>
      </section>

      <section aria-label="Questions and answers" className="relative z-10 font-sans text-navy">
        <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[4.5rem] lg:pb-[5.85rem] lg:pl-[3rem] lg:pr-[3.4rem] lg:pt-[4.9rem]">
          <div className={`${reveal.rise} ${styles.layout}`} style={{ "--delay": "0.5s" }}>
            <aside className={styles.aside}>
              <nav aria-labelledby="faq-topics" className={styles.topics}>
                <h2 id="faq-topics" className={styles.label}>
                  {aside.topics}
                </h2>
                <ul className={styles.topicList}>
                  {shown.map((topic) => (
                    <li key={topic.id}>
                      <a href={`#${topic.id}`} aria-current={current === topic.id ? "location" : undefined} onClick={(event) => go(event, topic.id)} className={styles.topic}>
                        {topic.title}
                        <span className={styles.count}>
                          {topic.faqs.length}
                          <span className="sr-only">{topic.faqs.length === 1 ? " question" : " questions"}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className={styles.contact}>
                <div className={styles.photo}>
                  <Image src={contact.image} alt={contact.alt} fill sizes="(min-width: 1024px) 22rem, 11rem" className="object-cover object-[50%_18%]" />
                </div>
                <p className="mt-[1.2rem] text-[1.25rem] font-medium leading-[1.4] tracking-[-0.01em] lg:mt-[1.35rem] lg:text-[1.389rem]">{contact.text}</p>
                <Button href={contact.cta.href} variant="navy" className="mt-[1.4rem] gap-[0.7rem] self-start focus-visible:ring-navy/40! focus-visible:ring-offset-2 max-lg:h-[3.4rem] max-lg:px-[1.5rem] max-lg:text-[1.1rem] lg:mt-[1.5rem] lg:px-[2.4rem]">
                  {contact.cta.label}
                  <RiArrowRightLine aria-hidden className="size-[1.2rem]" />
                </Button>
              </div>
            </aside>

            <div className={styles.content}>
              {/* said aloud by a screen reader when a search changes the list */}
              <p aria-live="polite" className="sr-only">
                {words.length ? (found ? `${found} ${found === 1 ? "question matches" : "questions match"} your search` : hero.empty) : ""}
              </p>

              {shown.length ? (
                shown.map((topic) => (
                  <section key={topic.id} aria-labelledby={topic.id} className="mt-[3rem] first-of-type:mt-0 lg:mt-[4.3rem]">
                    <h2 id={topic.id} className="scroll-mt-[1.5rem] text-[1.7rem] font-medium leading-[1.3] tracking-[-0.02em] lg:scroll-mt-[2.4rem] lg:text-[2.3rem]">
                      {topic.title}
                    </h2>

                    <div className="mt-[1.1rem] border-t border-[#edeff3] lg:mt-[1.15rem]">
                      {topic.faqs.map((faq) => {
                        const isOpen = faq.id === open;
                        return (
                          <div key={faq.id} className="border-b border-[#edeff3]">
                            <h3>
                              <button
                                type="button"
                                id={`faq-${faq.id}`}
                                aria-expanded={isOpen}
                                aria-controls={`faq-${faq.id}-answer`}
                                onClick={() => setOpen(isOpen ? null : faq.id)}
                                className="flex w-full items-center justify-between gap-[1.5rem] pb-[0.8rem] pt-[1.5rem] text-left text-[1.2rem] font-medium leading-[1.3] tracking-[-0.01em] outline-none focus-visible:underline lg:pt-[1.75rem] lg:text-[1.389rem]"
                              >
                                {faq.question}
                                <span aria-hidden data-open={isOpen} className={accordion.plus} />
                              </button>
                            </h3>
                            <div id={`faq-${faq.id}-answer`} role="region" aria-labelledby={`faq-${faq.id}`} data-open={isOpen} className={accordion.panel}>
                              <div className={accordion.inner}>
                                <p className={`${accordion.answer} max-w-[48.6rem] pb-[0.8rem] text-[1.15rem] leading-[1.5] text-[#4a5468] lg:text-[1.215rem]`}>{faq.answer}</p>
                              </div>
                            </div>
                            {/* the rest of the row's bottom padding, below the answer when there is one */}
                            <div aria-hidden className="h-[0.7rem] lg:h-[0.95rem]" />
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))
              ) : (
                <div className="flex flex-col items-center rounded-[0.83rem] border border-[#ebedee] bg-[#faf8f3] px-[1.5rem] py-[3.5rem] text-center">
                  <p className="text-[1.215rem] leading-[1.48] text-[#4a5468]">{hero.empty}</p>
                  <Button variant="outline" onClick={() => setQuery("")} className="mt-[1.5rem] h-[3.2rem]! px-[1.6rem]! text-[1.05rem]! focus-visible:ring-navy/40!">
                    {hero.reset}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FaqHelp;
