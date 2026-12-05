import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import PostSlider from "./PostSlider";

/**
 * Blog page hero, on white: a centred tag, heading and a few words, then the
 * articles as a row of wide cards. One card sits in the middle with a slice
 * of the next and the previous either side; the row can be dragged or swiped
 * sideways (see PostSlider.jsx).
 *
 * Everything comes in by itself as the page opens (`rise` and `wordsNow` in
 * reveal.module.css), without waiting for any script.
 *
 * The site header lies over the top of it (see OVER_LIGHT in Header.jsx),
 * which is why the panel starts with so much padding. The white carries
 * straight on into the list of articles under it (PostGrid.jsx).
 */
const BlogHero = ({ hero, posts }) => (
  <section aria-labelledby="blog-heading" className="relative z-10 font-sans text-navy">
    {/* the cards waiting off to the side are cut off at the edge of the screen */}
    <div className="overflow-x-clip bg-white pb-[3rem] pt-[7.4rem] lg:pb-[4.3rem] lg:pt-[9.84rem]">
      <div className="flex flex-col items-center px-[1.25rem] text-center">
        <SectionTag now>{hero.tag}</SectionTag>
        <h1 id="blog-heading" className={`${reveal.wordsNow} mt-[0.9rem] text-balance text-[2.35rem] font-medium leading-[1.14] tracking-[-0.02em] lg:mt-[0.88rem] lg:text-[3.333rem]`}>
          <RevealWords lines={hero.lines} />
        </h1>
        <p className={`${reveal.rise} mt-[1rem] max-w-[35rem] text-[1.15rem] leading-[1.48] text-[#4a5468] lg:mt-[1.15rem] lg:text-[1.215rem]`} style={{ "--delay": "0.3s" }}>
          {hero.text}
        </p>
      </div>

      <div className={`${reveal.rise} mt-[2.6rem] lg:mt-[4.08rem]`} style={{ "--delay": "0.4s" }}>
        <PostSlider posts={posts} start={hero.start} />
      </div>
    </div>
  </section>
);

export default BlogHero;
