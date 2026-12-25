import type { Metadata } from "next";
import { HomeStorefrontView } from "@/components/home/HomeStorefrontView";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export const metadata: Metadata = {
  title: HOMEPAGE_CONTENT.seo.title,
  description: HOMEPAGE_CONTENT.seo.description,
};

export default function HomePage() {
  return <HomeStorefrontView />;
}
