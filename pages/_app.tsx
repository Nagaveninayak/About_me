import React from "react";
import Head from "next/head";
import "../styles/globals.css";

function MyApp({ Component, pageProps }: any) {
  return (
    <>
      <Head>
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