import BlogHero from "@/components/blog/BlogHero";
import PostGrid from "@/components/blog/PostGrid";
import { BLOG_HERO, BLOG_LIST, BLOG_POSTS } from "@/config/blog";
import { createPageMetadata } from "@/lib/seo";

// the hero's row of cards: the articles it names, in its own order
const featured = BLOG_HERO.featured.map((id) => BLOG_POSTS.find((post) => post.id === id)).filter(Boolean);

const BlogPage = () => {
  return (
    <>
      <BlogHero hero={BLOG_HERO} posts={featured} />
      <PostGrid posts={BLOG_POSTS} list={BLOG_LIST} />
    </>
  );
};

export default BlogPage;

export async function generateMetadata() {
  return createPageMetadata("/blog");
}
