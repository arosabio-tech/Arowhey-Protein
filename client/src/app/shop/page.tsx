import type { Metadata } from "next";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop AROWHEY++ Sugar-Free Whey Protein Powder in Chocolate and Kesar Elaichi flavour packs.",
};

export default function ShopPage() {
  return <ShopView />;
}
