"use client";

import useSectionNav from "@/components/home/shared/useSectionNav";
import styles from "./article.module.css";

/**
 * "Table of content": a link to every section of the article.
 *
 * A click glides the page to that section (with the site's smooth scrolling
 * when it is running, the browser's own otherwise). While the page scrolls,
 * the section being read is marked in the list with a gold dash. Both come
 * from useSectionNav.js.
 *
 * Without scripts the links still work: each is a plain link to the
 * heading's id.
 *
 * title: the heading over the list
 * items: [{ anchor, title }], the id and the words of each section heading
 */
const ArticleToc = ({ title, items }) => {
  const { current, go } = useSectionNav(items.map((item) => item.anchor));

  return (
    <nav aria-labelledby="toc-heading" className={styles.toc}>
      <h2 id="toc-heading" className={styles.asideHeading}>
        {title}
      </h2>
      <ol className={styles.tocList}>
        {items.map((item) => (
          <li key={item.anchor}>
            <a href={`#${item.anchor}`} aria-current={current === item.anchor ? "location" : undefined} onClick={(event) => go(event, item.anchor)} className={styles.tocLink}>
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default ArticleToc;
