import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected AROWHEY++ Sugar-Free Whey Protein Powder flavour packs.",
};

export default function CartPage() {
  return <CartView />;
}
