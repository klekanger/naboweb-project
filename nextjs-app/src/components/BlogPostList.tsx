import BlogPostItem, { type BlogPostItemProps } from "@/components/BlogPostItem";

export default function BlogPostList(props: {
  posts: BlogPostItemProps["post"][];
  className?: string;
}) {
  const { posts, className } = props ?? {};

  if (!posts || posts.length === 0) return null;

  return (
    <section className={`space-y-8 ${className}`}>
      {posts.map((post) => (
        <BlogPostItem key={post?._id} post={post} />
      ))}
    </section>
  );
}
