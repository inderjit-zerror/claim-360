import { BLOG_POSTS } from "@/config/blog";
import { BLOG_ARTICLES } from "@/config/blogArticles";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-08-12" -> "12 Aug 2026". Worked out from the text itself, so the
// server and the browser always agree, whatever their time zones.
export function formatPostDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// "Physical shares vs demat: what you need to know" -> "physical-shares-vs-demat-what-you-need-to-know"
export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// the articles that have a page: the ones with words in blogArticles.js
export function getArticleIds() {
  return BLOG_POSTS.filter((post) => BLOG_ARTICLES[post.id]).map((post) => post.id);
}

/**
 * One article, ready for its page: the post from the list (title, picture,
 * date ...) together with its words. Every section is given an `anchor`, made
 * from its title, which the "Table of content" links to.
 *
 * Returns null when there is no such article.
 */
export function getArticle(id) {
  const post = BLOG_POSTS.find((item) => item.id === id);
  const words = BLOG_ARTICLES[id];
  if (!post || !words) return null;

  const taken = new Set();
  const sections = words.sections.map((section, index) => {
    // two sections with the same title still get an anchor each
    let anchor = slugify(section.title) || `section-${index + 1}`;
    while (taken.has(anchor)) anchor = `${anchor}-${index + 1}`;
    taken.add(anchor);
    return { ...section, anchor };
  });

  return { post, intro: words.intro, sections };
}
