import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Product Details",
  description:
    "Detailed nutrition, ingredients, flavour selection, preparation instructions, and safety information for AROWHEY++ Sugar-Free Whey Protein Powder.",
};

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<LoadingState variant="page" label="Loading product details..." />}>
      <ProductDetailView />
    </Suspense>
  );
}
