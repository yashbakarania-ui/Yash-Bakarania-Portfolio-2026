import "./globals.css";
import { Toaster } from "sonner";
import { getSeoSingleton } from "@/lib/contentService";

export async function generateMetadata() {
  const seo = await getSeoSingleton();
  const title = seo?.title || "Yash Bakarania — Motion Artist";
  const description = seo?.description || "3D Animation & Motion Graphics. From still ideas to moving stories.";
  const url = seo?.og_url || process.env.NEXT_PUBLIC_SITE_URL || "";
  const image = seo?.og_image || undefined;

  return {
    metadataBase: url ? new URL(url) : undefined,
    title: { default: title, template: "%s · Yash Bakarania" },
    description,
    keywords: seo?.keywords || "",
    icons: seo?.favicon_url ? { icon: seo.favicon_url } : undefined,
    openGraph: {
      title,
      description,
      url: url || undefined,
      type: "website",
      images: image ? [{ url: image, width: 1200, height: 630, alt: title }] : undefined
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
      creator: seo?.twitter_handle || undefined
    }
  };
}

export async function generateViewport() {
  const seo = await getSeoSingleton();
  return { themeColor: seo?.theme_color || "#FF5F1F" };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  );
}
