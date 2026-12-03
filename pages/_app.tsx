import React from "react";
import Head from "next/head";
import "../styles/globals.css";

const SITE_URL = "https://about-me-nav.vercel.app";
const SHARE_TITLE = "Nagaveni Nayak · Software Engineer";
const SHARE_DESCRIPTION =
  "Engineer by profession, explorer by curiosity. A time-of-day portfolio from a woman in tech building web products, SaaS systems, and thoughtful digital experiences.";
const SHARE_IMAGE = `${SITE_URL}/images/about/front_folio.png`;

function MyApp({ Component, pageProps }: any) {
  return (
    <>
      <Head>
        <title>{SHARE_TITLE}</title>
        <meta name="description" content={SHARE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />

        <link rel="icon" href="/images/about/front_folio.png" type="image/png" />
        <link
          rel="shortcut icon"
          href="/images/about/front_folio.png"
          type="image/png"
        />
        <link rel="apple-touch-icon" href="/images/about/front_folio.png" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Nagaveni Nayak" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:title" content={SHARE_TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta property="og:image" content={SHARE_IMAGE} />
        <meta property="og:image:alt" content="Portrait of Nagaveni Nayak" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHARE_DESCRIPTION} />
        <meta name="twitter:image" content={SHARE_IMAGE} />
        <meta name="twitter:image:alt" content="Portrait of Nagaveni Nayak" />

        <link rel="preload" as="image" href="/images/day.webp" />
        <link rel="preload" as="image" href="/images/sunset.webp" />
        <link rel="preload" as="image" href="/images/night.webp" />
        <link rel="preload" as="image" href="/images/moon.png" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;