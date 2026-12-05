"use client";

import { useRef, useState } from "react";
import { Link } from "next-view-transitions";
import { RiArrowRightLine, RiSearchLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import useReveal from "@/components/home/shared/useReveal";
import reveal from "@/components/home/shared/reveal.module.css";
import PostArt from "./PostArt";
import PostMeta from "./PostMeta";
import styles from "./postGrid.module.css";

const ALL = "all";

const TAB = "flex h-[2.78rem] shrink-0 items-center whitespace-nowrap rounded-full px-[0.76rem] text-[1.04rem] leading-none outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-navy/40";

// the words a search looks through, in small letters
const haystack = (post) => `${post.title} ${post.category} ${post.excerpt ?? ""}`.toLowerCase();

/**
 * Every article, three in a row (two on tablets, one on phones), under a bar
 * with the categories on the left and a search box on the right.
 *
 * A category shows only its own articles, the search box narrows them down
 * as you type (both at once works too), and "Load More" brings in the next
 * few. The categories are read from the articles themselves, so a new one
 * appears in the bar as soon as an article uses it.
 *
 * posts: the articles (see src/config/blog.js)
 * list:  the words on the bar and the button, and how many cards one
 *        "Load More" adds
 */
const PostGrid = ({ posts, list }) => {
  const rootRef = useRef(null);
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(list.pageSize);

  // pieces marked data-reveal fade in the first time they come into view
  useReveal(rootRef);

  // every category once, in the order they first appear
  const categories = [...new Set(posts.map((post) => post.category))];
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = posts.filter((post) => (category === ALL || post.category === category) && words.every((word) => haystack(post).includes(word)));
  const visible = matches.slice(0, shown);

  // a new category or search starts again from the first few cards
  const pick = (next) => {
    setCategory(next);
    setShown(list.pageSize);
  };
  const search = (event) => {
    setQuery(event.target.value);
    setShown(list.pageSize);
  };
  const reset = () => {
    setCategory(ALL);
    setQuery("");
    setShown(list.pageSize);
  };

  return (
    <section ref={rootRef} id="articles" aria-labelledby="articles-heading" className="relative z-10 font-sans text-navy">
      <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[4.5rem] pt-[3rem] lg:px-[4rem] lg:pb-[7rem] lg:pt-[4.2rem]">
        <h2 id="articles-heading" className="sr-only">
          {list.heading}
        </h2>

        <div data-reveal="" className={`${reveal.reveal} flex flex-col gap-[1rem] md:flex-row md:items-center md:justify-between`}>
          {/* on a phone the bar can be swiped sideways when the categories do not all fit */}
          <div role="group" aria-label="Show articles about" className="scroller_none -mx-[1.25rem] overflow-x-auto px-[1.25rem] md:mx-0 md:overflow-visible md:px-0">
            <div className="inline-flex items-center gap-[0.4rem] rounded-full border border-[#ebedee] bg-[#faf8f3] p-[0.22rem] lg:gap-[1.36rem]">
              {[ALL, ...categories].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => pick(name)}
                  className={`${TAB} ${category === name ? "bg-[#1e1e1e] text-white" : "text-[#4a5468] hover:text-navy"}`}
                >
                  {name === ALL ? list.all : name}
                </button>
              ))}
            </div>
          </div>

          <label className="flex h-[3.4rem] w-full shrink-0 cursor-text items-center gap-[0.76rem] rounded-full border border-[#ebedee] bg-[#faf8f3] pl-[1.6rem] pr-[1.2rem] transition-colors duration-200 focus-within:border-[#d9d2bd] md:w-[20.2rem]">
            <RiSearchLine aria-hidden className="size-[1.25rem] shrink-0 text-[#6b7382]" />
            <span className="sr-only">Search the articles</span>
            <input
              type="search"
              value={query}
              onChange={search}
              placeholder={list.search}
              autoComplete="off"
              // 16px on phones: an iPhone zooms the page in on any smaller box you type in
              className={`${styles.search} h-full min-w-0 flex-1 bg-transparent text-[16px] leading-none text-navy outline-none placeholder:text-[#8a91a0] lg:text-[1.04rem]`}
            />
          </label>
        </div>

        {/* said aloud by a screen reader when the cards change */}
        <p aria-live="polite" className="sr-only">
          {matches.length === 0 ? list.empty : `Showing ${visible.length} of ${matches.length} articles`}
        </p>

        {/* data-reveal only gets this box marked when it scrolls into view; the
            cards' own entrance is in postGrid.module.css. The box stays put
            when the cards inside it change, so the mark is never lost. */}
        <div data-reveal="" className={`${styles.results} mt-[2.2rem] lg:mt-[3.27rem]`}>
          {visible.length ? (
            <ul className="grid gap-x-[1.67rem] gap-y-[2.6rem] md:grid-cols-2 lg:grid-cols-3 lg:gap-y-[3.2rem]">
              {visible.map((post, index) => (
                <li key={post.id} className={styles.card} style={{ "--delay": `${(index % list.pageSize) * 0.07}s` }}>
                  {/* the whole card is the link: the title's link is stretched over it */}
                  <article className="group relative">
                    <PostArt post={post} className="aspect-[11/8] [--art-radius:0.6rem]" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 92vw" />
                    <PostMeta post={post} className="mt-[1.3rem] lg:mt-[1.64rem]" />
                    {/* two lines at most; on wide screens they keep the design's line length */}
                    <h3 className="mt-[0.6rem] line-clamp-2 text-[1.45rem] font-medium leading-[1.27] tracking-[-0.01em] text-[#1e1e1e] lg:max-w-[27.5rem] lg:text-[1.667rem]">
                      <Link href={`/blog/${post.id}`} className="outline-none after:absolute after:inset-0 after:rounded-[0.6rem] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-navy/40 focus-visible:after:ring-offset-4">
                        {post.title}
                      </Link>
                    </h3>
                    {/* an arrow slides in before the words when the card is pointed at */}
                    <p aria-hidden className={`${styles.more} mt-[1rem] flex items-center text-[1.215rem] leading-[1.3] text-[#4a5468] lg:mt-[1.26rem]`}>
                      <RiArrowRightLine className={styles.arrow} />
                      {list.read}
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className={`${styles.card} flex flex-col items-center rounded-[0.83rem] border border-[#ebedee] bg-[#faf8f3] px-[1.5rem] py-[3.5rem] text-center`}>
              <p className="text-[1.215rem] leading-[1.48] text-[#4a5468]">{list.empty}</p>
              <Button variant="outline" onClick={reset} className="mt-[1.5rem] h-[3.2rem]! px-[1.6rem]! text-[1.05rem]! focus-visible:ring-navy/40!">
                {list.reset}
              </Button>
            </div>
          )}
        </div>

        {matches.length > visible.length ? (
          <div className="mt-[3rem] flex justify-center lg:mt-[4.03rem]">
            <Button variant="navy" onClick={() => setShown((count) => count + list.pageSize)} className="gap-[0.7rem] focus-visible:ring-navy/40! focus-visible:ring-offset-2">
              {list.more}
              <RiArrowRightLine aria-hidden className="size-[1.2rem]" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default PostGrid;
