"use client";

import { useEffect, useRef, useState } from "react";
import { RiCheckLine, RiFacebookCircleFill, RiLinkedinBoxFill, RiLinksLine, RiTwitterXLine } from "@remixicon/react";
import { absoluteUrl } from "@/utils/url";
import styles from "./article.module.css";

// Where each network takes a page to share. `url` and `title` arrive ready
// to be put in an address.
const NETWORKS = [
  { id: "facebook", label: "Share on Facebook", Icon: RiFacebookCircleFill, href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
  { id: "x", label: "Share on X", Icon: RiTwitterXLine, href: (url, title) => `https://x.com/intent/post?url=${url}&text=${title}` },
  { id: "linkedin", label: "Share on LinkedIn", Icon: RiLinkedinBoxFill, href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
];

// the address as the visitor sees it, without any #section on the end
const liveAddress = () => window.location.origin + window.location.pathname;

/**
 * "Share article": a button that copies the page's address, then a link for
 * each network, which opens that network's own share page in a new tab.
 *
 * title:  the article's title, offered to the network as the words to post
 * path:   the article's address on the site, for example /blog/unclaimed-dividends
 * labels: BLOG_ARTICLE from src/config/blog.js
 */
const ArticleShare = ({ title, path, labels }) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(liveAddress());
    } catch {
      // the browser refused (an old one, or a page not served over https)
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  };

  // The links are first written with the site's address from
  // src/config/site.js, so they work without scripts.
  const words = encodeURIComponent(title);
  const address = encodeURIComponent(absoluteUrl(path));

  return (
    <div className={styles.share}>
      <h2 className={styles.asideHeading}>{labels.share}</h2>
      <ul className={styles.shareList}>
        <li>
          <button type="button" onClick={copy} aria-label={labels.copy} className={styles.shareLink}>
            {copied ? <RiCheckLine aria-hidden /> : <RiLinksLine aria-hidden />}
          </button>
        </li>
        {NETWORKS.map(({ id, label, Icon, href }) => (
          <li key={id}>
            <a
              href={href(address, words)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              // share the address the visitor is really on
              onClick={(event) => {
                event.currentTarget.href = href(encodeURIComponent(liveAddress()), words);
              }}
              className={styles.shareLink}
            >
              <Icon aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      {/* said aloud by a screen reader when the address has been copied */}
      <p aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </p>
    </div>
  );
};

export default ArticleShare;
