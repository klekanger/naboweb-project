import {
  defineLive,
  resolvePerspectiveFromCookies,
  type LivePerspective,
} from "next-sanity/live";
import type { QueryParams } from "next-sanity";
import { cookies, draftMode } from "next/headers";
import { client } from "./client";
// import { token } from "./token";

const token = process.env.SANITY_VIEWER_TOKEN;

if (!token) {
  throw new Error("Missing SANITY_VIEWER_TOKEN");
}

/**
 * Use defineLive to enable automatic revalidation and refreshing of your fetched content
 * Learn more: https://github.com/sanity-io/next-sanity?tab=readme-ov-file#1-configure-definelive
 */

export const { sanityFetch, SanityLive } = defineLive({
  client,
  // Required for showing draft content when the Sanity Presentation Tool is used, or to enable the Vercel Toolbar Edit Mode
  serverToken: token,
  // Required for stand-alone live previews, the token is only shared to the browser if it's a valid Next.js Draft Mode session
  browserToken: token,
});

export type DynamicFetchOptions = {
  perspective: LivePerspective;
  stega: boolean;
};

/**
 * Resolve perspective and stega for `sanityFetch` calls outside `"use cache"` boundaries.
 * With `cacheComponents: true`, next-sanity v13 defaults to published content without stega,
 * even in Draft Mode, so draft previews must pass these options explicitly.
 */
export async function getDynamicFetchOptions(): Promise<DynamicFetchOptions> {
  const { isEnabled: isDraftMode } = await draftMode();
  if (!isDraftMode) {
    return { perspective: "published", stega: false };
  }

  const perspective = await resolvePerspectiveFromCookies({
    cookies: await cookies(),
  });
  return { perspective, stega: true };
}

/**
 * Uncached fetch for dynamic routes (outside `"use cache"` boundaries).
 * next-sanity v13 `sanityFetch` calls `cacheTag()` internally and must run inside `"use cache"`,
 * so request-time fetches go through the client directly. Perspective and stega default to
 * `getDynamicFetchOptions()` so Draft Mode keeps showing drafts with Visual Editing overlays.
 */
export async function sanityFetchUncached<const QueryString extends string>({
  query,
  params = {},
  ...options
}: {
  query: QueryString;
  params?: QueryParams;
} & Partial<DynamicFetchOptions>) {
  const { perspective, stega } =
    options.perspective === undefined
      ? await getDynamicFetchOptions()
      : { perspective: options.perspective, stega: options.stega ?? false };

  const data = await client.fetch(query, params, { perspective, stega });
  return { data };
}
