import { RiTimeLine } from "@remixicon/react";

/**
 * The small line above an article's title: its category on a cream label,
 * then a clock and the reading time.
 */
const PostMeta = ({ post, className = "" }) => (
  <p className={`flex flex-wrap items-center gap-x-[0.97rem] gap-y-[0.5rem] ${className}`}>
    <span className="inline-flex h-[1.75rem] items-center rounded-[0.35rem] border border-[#ebedee] bg-[#f6f1e2] px-[0.72rem] text-[0.868rem] font-medium leading-none text-navy">{post.category}</span>
    <span className="inline-flex items-center gap-[0.5rem] text-[0.868rem] leading-none text-[#6b7382]">
      <RiTimeLine aria-hidden className="size-[1.05rem]" />
      {post.minutes} min read
    </span>
  </p>
);

export default PostMeta;
