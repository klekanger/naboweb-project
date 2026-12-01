import { urlForImage } from "@/sanity/lib/utils";
import type {
  AllBlogCollectionQueryResult,
  BlogCollectionQueryResult,
} from "@/types/sanity.types";
import { toPlainText } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import type { Image as SanityImage } from "sanity";

export type BlogPostItemProps = {
  post:
    | BlogCollectionQueryResult[number]
    | AllBlogCollectionQueryResult[number];
};

export default function BlogPostItem({ post }: BlogPostItemProps) {
  const { title, excerpt, featuredImage, slug, privatePost } = post ?? {};

  if (!title || !excerpt || !featuredImage || !slug) {
    console.warn("[blog-post.item.tsx] Missing data in post prop.");
    return null;
  }

  const urlToPost = privatePost ? `/information/post/${slug}` : `/blog/${slug}`;

  return (
    <article key={post?._id}>
      <div className="grid-cols-12 gap-2 pb-2 md:grid md:pb-8 lg:gap-8">
        <div className="relative order-last overflow-hidden rounded-xl md:col-span-5 lg:col-span-6">
          <Link href={urlToPost} passHref>
            <Image
              className="aspect-16/10 rounded-xl object-cover"
              src={
                urlForImage(featuredImage as SanityImage)
                  ?.width(1600)
                  .height(900)
                  .dpr(2)
                  .url() ?? ""
              }
              alt={featuredImage?.alt ?? ""}
              width={1600}
              height={900}
              placeholder="blur"
              blurDataURL={featuredImage?.lqip ?? ""}
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </Link>
        </div>

        <div className="md:col-span-7 md:pr-8 lg:col-span-6 prose lg:prose-xl pt-4 md:pt-0">
          <Link href={urlToPost} passHref className="no-underline">
            <h2 className="text-2xl mt-0 lg:mt-0 ">
              {title}&nbsp;
              {privatePost && (
                <span className="relative inline-block group">
                  <span
                    className="text-[1.2rem] align-super cursor-help"
                    aria-label="Artikkelen er kun for innloggede brukere"
                  >
                    🔓
                  </span>
                  <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-brand-secondary text-white text-sm rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10 font-normal">
                    Artikkelen er kun for innloggede brukere
                  </span>
                </span>
              )}
            </h2>
          </Link>
          <p>
            {excerpt && `${toPlainText(excerpt).slice(0, 500)}`}
            <Link href={urlToPost} className="pt-4 no-underline md:block">
              Les&nbsp;mer »
            </Link>
          </p>
        </div>
      </div>
    </article>
  );
}
