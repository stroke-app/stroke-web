import { Link } from "@tanstack/react-router";

import type { Post } from "#/lib/blog";

/** A post in a list: its title, and what it answers. */
export function PostLink({ post }: { post: Post }) {
  return (
    <Link to="/blog/$slug" params={{ slug: post.slug }} className="group block">
      <span className="block text-[1.25rem] leading-[1.3] font-medium tracking-[-0.025em] text-balance underline-offset-4 group-hover:underline">
        {post.title}
      </span>
      <span className="mt-1.5 block text-[16px] leading-[1.55] text-pretty text-muted-foreground">
        {post.description}
      </span>
    </Link>
  );
}
