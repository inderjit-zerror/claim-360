import { RiCalendarLine, RiQuillPenLine, RiTimeLine } from "@remixicon/react";
import RevealWords from "@/components/home/shared/RevealWords";
import SectionTag from "@/components/home/shared/SectionTag";
import reveal from "@/components/home/shared/reveal.module.css";
import { formatPostDate } from "@/lib/blog";
import PostArt from "./PostArt";

const META = "flex items-center gap-[0.5rem] px-[1.1rem] first:pl-0 last:pr-0 lg:px-[1.35rem]";
const META_ICON = "size-[1.15rem] shrink-0 text-[#8a91a0]";

/**
 * The top of an article page, on white: the article's category on a small
 * label, its title, a line with who wrote it, when, and how long it takes to
 * read, and then its picture, almost as wide as the page.
 *
 * Everything comes in by itself as the page opens (`rise` and `wordsNow` in
 * reveal.module.css), without waiting for any script, and the picture is
 * fetched ahead of the others.
 *
 * The site header lies over the top of it (see Header.jsx), which is why the
 * panel starts with so much padding. The white carries straight on into the
 * article under it (ArticleBody.jsx).
 *
 * post:   the article (see BLOG_POSTS in src/config/blog.js)
 * labels: BLOG_ARTICLE from the same file
 */
const ArticleIntro = ({ post, labels }) => (
  <section aria-labelledby="article-heading" className="relative z-10 font-sans text-navy">
    <div className="bg-white px-[1.25rem] pt-[7.4rem] lg:px-[2.7rem] lg:pt-[9.84rem]">
      <div className="flex flex-col items-center text-center">
        <SectionTag now>{post.category}</SectionTag>
        <h1 id="article-heading" className={`${reveal.wordsNow} mt-[1rem] max-w-[47.5rem] text-balance text-[2.1rem] font-medium leading-[1.2] tracking-[-0.02em] lg:mt-[1.1rem] lg:text-pretty lg:text-[3.5rem] lg:leading-[1.13]`}>
          <RevealWords lines={[[post.title]]} />
        </h1>

        <ul className={`${reveal.rise} mt-[1.6rem] flex flex-wrap items-center justify-center gap-y-[0.7rem] divide-x divide-[#dfe2e7] text-[1.04rem] leading-none text-[#6b7382] lg:mt-[2.8rem] lg:text-[1.15rem]`} style={{ "--delay": "0.3s" }}>
          <li className={META}>
            <RiQuillPenLine aria-hidden className={META_ICON} />
            {post.author ?? labels.author}
          </li>
          <li className={META}>
            <RiCalendarLine aria-hidden className={META_ICON} />
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          </li>
          <li className={META}>
            <RiTimeLine aria-hidden className={META_ICON} />
            {post.minutes} min read
          </li>
        </ul>
      </div>

      <div className={`${reveal.rise} mt-[2.6rem] lg:mt-[5rem]`} style={{ "--delay": "0.4s" }}>
        <PostArt post={post} preload sizes="(min-width: 1024px) 94vw, 100vw" className="aspect-[4/3] [--art-radius:0.9rem] md:aspect-[11/6] md:[--tile:23%] lg:[--art-radius:1.2rem]" />
      </div>
    </div>
  </section>
);

export default ArticleIntro;
