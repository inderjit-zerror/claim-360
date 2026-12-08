import { RiArrowRightLine } from "@remixicon/react";
import Button from "@/components/common/Button";
import ArticleShare from "./ArticleShare";
import ArticleToc from "./ArticleToc";
import styles from "./article.module.css";

// a bullet or a numbered point: plain words, or a few words in bold and the rest
const Point = ({ item }) =>
  typeof item === "string" ? (
    item
  ) : (
    <>
      <strong>{item.lead}</strong> {item.text}
    </>
  );

// one piece of a section (the kinds are listed at the top of src/config/blogArticles.js)
const Block = ({ block, noteLabel }) => {
  if (typeof block === "string") return <p>{block}</p>;
  if (block.sub) return <h3>{block.sub}</h3>;
  if (block.list) {
    return (
      <ul className={styles.bullets}>
        {block.list.map((item, index) => (
          <li key={index}>
            <Point item={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.steps) {
    return (
      <ol className={styles.steps}>
        {block.steps.map((item, index) => (
          <li key={index}>
            <Point item={item} />
          </li>
        ))}
      </ol>
    );
  }
  if (block.note) {
    return (
      <p className={styles.note}>
        <strong>{noteLabel}</strong> {block.note}
      </p>
    );
  }
  return null;
};

/**
 * The article itself, under the picture, in two columns.
 *
 * Left, narrow: the "Table of content" (a link to every section) and the
 * share buttons. This column is sticky: it stays where it is on the screen
 * while the article beside it scrolls past, and lets go when the article
 * ends. Right, wide: the article on a cream card, ending with the navy card
 * that invites a consultation.
 *
 * On phones and tablets there is one column: the table of content and the
 * share buttons first, not sticky, then the article.
 *
 * The white panel ends with rounded bottom corners and the footer is tucked
 * underneath (see TUCKED_UNDER in Footer.jsx).
 *
 * article: the post, its opening paragraphs and its sections (see getArticle
 *          in src/lib/blog.js)
 * labels:  BLOG_ARTICLE from src/config/blog.js
 */
const ArticleBody = ({ article, labels }) => {
  const { post, intro, sections } = article;
  const cta = labels.cta;

  return (
    <section aria-label="Article" className="relative z-10 font-sans text-navy">
      <div className="rounded-b-[1.4rem] bg-white px-[1.25rem] pb-[4.5rem] pt-[2.4rem] lg:px-[2.7rem] lg:pb-[6.2rem] lg:pt-[4.5rem]">
        <div className={styles.layout}>
          <aside className={styles.aside}>
            <ArticleToc title={labels.toc} items={sections.map(({ anchor, title }) => ({ anchor, title }))} />
            <ArticleShare title={post.title} path={`/blog/${post.id}`} labels={labels} />
          </aside>

          <article className={styles.card}>
            <div className={styles.words}>
              {intro.map((text, index) => (
                <p key={index}>{text}</p>
              ))}

              {sections.map((section) => (
                <section key={section.anchor} aria-labelledby={section.anchor}>
                  <h2 id={section.anchor}>{section.title}</h2>
                  {section.blocks.map((block, index) => (
                    <Block key={index} block={block} noteLabel={labels.note} />
                  ))}
                </section>
              ))}
            </div>

            <div className={styles.cta}>
              <h2 className="text-[1.5rem] font-medium leading-[1.3] tracking-[-0.01em] text-white lg:text-[1.667rem]">{cta.title}</h2>
              <p className="mt-[0.9rem] max-w-[40rem] text-[1.1rem] leading-[1.55] text-white/70 lg:mt-[1.15rem] lg:text-[1.215rem] lg:leading-[1.6]">{cta.text}</p>
              <Button href={cta.button.href} variant="gold" className="mt-[1.8rem] gap-[0.7rem] max-lg:h-[3.4rem] max-lg:px-[1.4rem] max-lg:text-[1.1rem]">
                {cta.button.label}
                <RiArrowRightLine aria-hidden className="size-[1.2rem]" />
              </Button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default ArticleBody;
