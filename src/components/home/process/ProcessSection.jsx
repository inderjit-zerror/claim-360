"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";
import { isRemote, unsplashLoader } from "../shared/images";
import useNear from "../shared/useNear";
import useReveal from "../shared/useReveal";
import reveal from "../shared/reveal.module.css";
import styles from "./process.module.css";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP = "(min-width: 1024px)";
const two = (n) => String(n).padStart(2, "0");

/**
 * "How it works" steps.
 *
 * Desktop: the section is several screens tall and its content stays pinned
 * while you scroll through it. Each stretch of scrolling moves to the next
 * step: its picture slides up from below over the previous one (which shrinks
 * back into a stack) and the text and the step number change. The gold line
 * in the middle is drawn by the scroll itself: it starts as a dot at the top
 * and reaches the bottom exactly as the last step ends.
 *
 * Phone and tablet: the steps are simply listed one under another.
 */
const ProcessSection = ({ steps }) => {
  const rootRef = useRef(null);
  const lineRef = useRef(null);
  const [active, setActive] = useState(0);
  const count = steps.length;

  useReveal(rootRef);
  // The later pictures wait below the screen, where the browser would not
  // load them until they slide in. Fetch them once the section is close.
  const near = useNear(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    const line = lineRef.current;
    const media = gsap.matchMedia();

    media.add(DESKTOP, () => {
      // 0 when the section reaches the top of the screen, 1 when its end
      // reaches the bottom: exactly the stretch during which it is pinned
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          // The line follows the scroll position directly, through a CSS
          // variable, so drawing it never re-renders anything. The steps
          // share its length equally: each one lasts a quarter of the line.
          line.style.setProperty("--progress", self.progress.toFixed(4));
          setActive(Math.min(count - 1, Math.floor(self.progress * count)));
        },
      });
      return () => trigger.kill();
    });

    return () => media.revert();
  }, [count]);

  return (
    <section ref={rootRef} id="how-it-works" aria-label="How it works" className={`${styles.section} font-sans`} style={{ "--steps": count, "--active": active }}>
      <div className={styles.stage}>
        <div data-reveal="" className={`${reveal.reveal} ${styles.inner}`}>
          {/* step number: the digits roll to the current step (desktop only) */}
          <p aria-hidden className={styles.counter}>
            <span className={styles.digits}>
              <span className={styles.roll}>
                {steps.map((step, index) => (
                  <span key={step.id}>{two(index + 1)}</span>
                ))}
              </span>
            </span>
            <span className={styles.total}>/{two(count)}</span>
          </p>

          <ol className={styles.steps}>
            {steps.map((step, index) => {
              const state = index === active ? "active" : index < active ? "past" : "next";
              return (
                <li key={step.id} className={styles.step} data-state={state} style={{ "--depth": Math.abs(index - active), "--order": index }}>
                  <div className={styles.media}>
                    {step.image ? (
                      <Image
                        src={step.image}
                        alt={step.alt}
                        fill
                        sizes="(min-width: 1024px) 42vw, 100vw"
                        loader={isRemote(step.image) ? unsplashLoader : undefined}
                        loading={near ? "eager" : "lazy"}
                        className="object-cover"
                        style={{ objectPosition: step.focus }}
                      />
                    ) : (
                      <div className={styles.art}>
                        <span aria-hidden>{two(index + 1)}</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.body}>
                    <p className={styles.number}>
                      {two(index + 1)} <span>/{two(count)}</span>
                    </p>
                    <h3 className="text-[1.75rem] font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.222rem]">{step.title}</h3>
                    <p className="mt-[0.87rem] text-[1.15rem] leading-[1.5] text-[#a9b3c6] lg:text-[1.22rem]">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* gold line down the middle, drawn from top to bottom by the scroll */}
          <div ref={lineRef} aria-hidden className={styles.line}>
            <span className={styles.fill} />
            <span className={styles.head}>
              <span className={styles.dot} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
