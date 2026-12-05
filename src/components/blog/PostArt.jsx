"use client";

import Image from "next/image";
import ServiceIcon from "@/components/home/services/ServiceIcon";
import { isRemote, unsplashLoader } from "@/components/home/shared/images";
import styles from "./postArt.module.css";

/**
 * An article's picture with a glass tile and the article's icon in the
 * middle of it. Used by the cards in the blog hero and in the grid of
 * articles.
 *
 * post:      the article (image, alt, focus and icon are read from it)
 * sizes:     how wide the picture is shown, for next/image
 * className: where and how big the frame is (the picture fills it)
 * preload / loading: passed on to next/image
 */
const PostArt = ({ post, sizes, preload = false, loading, className = "" }) => (
  <div className={`${styles.art} ${className}`}>
    <Image
      src={post.image}
      alt={post.alt}
      fill
      sizes={sizes}
      loader={isRemote(post.image) ? unsplashLoader : undefined}
      preload={preload}
      loading={loading}
      draggable={false}
      className="object-cover"
      style={{ objectPosition: post.focus }}
    />
    <div aria-hidden className={styles.tile}>
      <ServiceIcon name={post.icon} className="w-[74%]" />
    </div>
  </div>
);

export default PostArt;
