/**
 * Root layout - for all pages
 */

import { Providers } from "@/app/providers";
import { nbNO } from "@clerk/localizations";
import { ClerkProvider } from "@clerk/nextjs";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { SanityLive } from "@/sanity/lib/live";
import { handleError } from "./client-utils";
import { draftMode } from "next/headers";
import { Toaster } from "sonner";
import { VisualEditing } from "next-sanity/visual-editing";
import DraftModeToast from "@/components/DraftModeToast";
import PlausibleRouteTracker from "@/components/PlausibleRouteTracker";
import { Suspense } from "react";
import Script from "next/script";
import { serializeJsonLd } from "@/lib/jsonLd";

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  ],
};

async function ClerkBodyContent({ children }: { children: React.ReactNode }) {
  const { isEnabled: isDraftMode } = await draftMode();

  return (
    <ClerkProvider
      localization={nbNO}
      appearance={{
        variables: {
          colorPrimary: "#005600",
        },
      }}
    >
      <body>
        <script
          type="application/ld+json"
          // JSON-LD is not executed as JS; this is the recommended way to embed it in Next.js.
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd) }}
        />
        <Providers>
          {/* The <Toaster> component is responsible for rendering toast notifications used in /app/client-utils.ts and /app/components/DraftModeToast.tsx */}
          <Toaster />
          {/* Track route changes for Plausible Analytics */}
          <PlausibleRouteTracker />
          {isDraftMode && (
            <>
              <DraftModeToast />
              {/*  Enable Visual Editing, only to be rendered when Draft Mode is enabled */}
              <VisualEditing />
            </>
          )}

          {/* The <SanityLive> component is responsible for making all sanityFetch calls in your application live, so should always be rendered. */}
          <SanityLive includeDrafts={isDraftMode} onError={handleError} />
        </Providers>
        {children}
      </body>
    </ClerkProvider>
  );
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="no"
      className={`${openSans.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <Script
        data-domain="gartnerihagen-askim.no"
        src="https://plausible.io/js/script.js"
        strategy="afterInteractive"
      />

      <Suspense
        fallback={
          <ClerkProvider
            localization={nbNO}
            appearance={{
              variables: {
                colorPrimary: "#005600",
              },
            }}
          >
            <body>
              <script
                type="application/ld+json"
                // JSON-LD is not executed as JS; this is the recommended way to embed it in Next.js.
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd) }}
              />
              <Providers>
                <Toaster />
                <SanityLive includeDrafts={false} onError={handleError} />
              </Providers>
              {children}
            </body>
          </ClerkProvider>
        }
      >
        <ClerkBodyContent>{children}</ClerkBodyContent>
      </Suspense>
    </html>
  );
}
