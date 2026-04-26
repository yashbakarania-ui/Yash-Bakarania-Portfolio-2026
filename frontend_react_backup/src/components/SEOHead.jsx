import React from "react";
import { Helmet } from "react-helmet-async";
import { useSEO } from "../lib/useContent";

const SEOHead = () => {
  const { data } = useSEO();
  if (!data) return null;
  const title = data.title || "Yash Bakarania — Motion Artist";
  const description =
    data.description ||
    "3D Animation & Motion Graphics. From still ideas to moving stories.";
  const url = data.og_url || "";
  const image = data.og_image || "";
  const themeColor = data.theme_color || "#FF5F1F";

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {data.keywords && <meta name="keywords" content={data.keywords} />}
      <meta name="theme-color" content={themeColor} />
      {data.favicon_url && <link rel="icon" href={data.favicon_url} />}

      {/* OpenGraph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      {image && <meta property="og:image" content={image} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}
      {data.twitter_handle && (
        <meta name="twitter:creator" content={data.twitter_handle} />
      )}
    </Helmet>
  );
};

export default SEOHead;
