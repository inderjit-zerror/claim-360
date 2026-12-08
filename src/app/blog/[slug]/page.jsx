import { notFound } from "next/navigation";
import ArticleBody from "@/components/blog/ArticleBody";
import ArticleIntro from "@/components/blog/ArticleIntro";
import { isRemote } from "@/components/home/shared/images";
import { BLOG_ARTICLE } from "@/config/blog";
import { getArticle, getArticleIds } from "@/lib/blog";
import { createMetadata } from "@/lib/seo";

// One article: /blog/<id>. The list of articles is in src/config/blog.js and
// their words in src/config/blogArticles.js.
const ArticlePage = async ({ params }) => {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <>
      <ArticleIntro post={article.post} labels={BLOG_ARTICLE} />
      <ArticleBody article={article} labels={BLOG_ARTICLE} />
    </>
  );
};

export default ArticlePage;

// every article is built ahead of time; any other address is "page not found"
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticleIds().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  const { post, intro } = article;
  return createMetadata({
    title: post.title,
    description: post.excerpt ?? intro[0],
    path: `/blog/${post.id}`,
    // a stock photo is asked for at the size link previews use
    image: isRemote(post.image) ? `${post.image}?auto=format&fit=crop&w=1200&h=630&q=75` : post.image,
    type: "article",
  });
}
