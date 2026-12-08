import { BLOG_POSTS } from "@/config/blog";
import { siteRoutes } from "@/config/site";
import { getArticleIds } from "@/lib/blog";
import { absoluteUrl } from "@/utils/url";

export default function sitemap() {
  const pages = siteRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(),
    changeFrequency: route.path === "/" ? "weekly" : "monthly",
    priority: route.priority,
  }));

  // every article that has a page, dated by the day it was published
  const ids = getArticleIds();
  const articles = BLOG_POSTS.filter((post) => ids.includes(post.id)).map((post) => ({
    url: absoluteUrl(`/blog/${post.id}`),
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...articles];
}
