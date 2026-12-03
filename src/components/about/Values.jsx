import LineIcon from "@/components/home/shared/LineIcon";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import styles from "@/components/home/services/services.module.css";

/**
 * "Our values": the tag, heading and a short paragraph centred over the
 * glass sphere, then four small frosted cards, two by two.
 *
 * It goes inside the services section (see src/app/about/page.jsx), which
 * gives it the sphere behind, the side margin (--edge) and the fade-in of
 * everything marked data-reveal.
 */
const Values = ({ values }) => (
  <div className="mt-[8rem] px-[var(--edge)] pb-[1rem] lg:mt-[14rem] lg:pb-[2.8rem]">
    <div className="flex flex-col items-center text-center">
      <SectionTag tone="dark">{values.tag}</SectionTag>
      <h2 data-reveal="" className="mt-[1.2rem] text-balance text-[2.35rem] font-medium leading-[1.125] tracking-[-0.02em] lg:text-[3.333rem]">
        <RevealWords lines={values.lines} />
      </h2>
      <p data-reveal="" className={`${reveal.reveal} mt-[1.18rem] max-w-[33.3rem] text-[1.15rem] leading-[1.45] text-white/90 lg:text-[1.22rem]`} style={{ "--delay": "0.2s" }}>
        {values.text}
      </p>
    </div>

    <ul className="mx-auto mt-[3.5rem] grid max-w-[66.25rem] gap-[0.9rem] lg:mt-[7rem] lg:grid-cols-2 lg:gap-[1.67rem]">
      {values.items.map((item, index) => (
        <li
          key={item.id}
          data-reveal=""
          className={`${reveal.reveal} ${styles.panel} flex items-center gap-[1.2rem] rounded-[0.6rem] p-[1.1rem] lg:gap-[1.67rem] lg:p-[1.36rem]`}
          style={{ "--delay": `${index * 0.08}s` }}
        >
          <span className="flex size-[4.8rem] shrink-0 items-center justify-center rounded-[0.4rem] bg-[#2e4a88] lg:size-[6.1rem]">
            <LineIcon name={item.icon} strokeWidth={1.25} className="size-[2.5rem] lg:size-[3.1rem]" />
          </span>
          <div>
            <h3 className="text-[1.45rem] font-medium leading-[1.2] lg:text-[1.667rem]">{item.title}</h3>
            <p className="mt-[0.5rem] max-w-[21.7rem] text-[1.08rem] leading-[1.53] text-[#a9b3c6] lg:mt-[0.7rem] lg:text-[1.146rem]">{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default Values;
