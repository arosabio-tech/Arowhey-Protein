"use client";

import { BenefitsSplitSection } from "@/components/home/BenefitsSplitSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FlavourShowcase } from "@/components/home/FlavourShowcase";
import { FormulationSection } from "@/components/home/FormulationSection";
import { HeroSection } from "@/components/home/HeroSection";
import { IngredientsQualitySection } from "@/components/home/IngredientsQualitySection";
import { NutritionalHighlightsStrip } from "@/components/home/NutritionalHighlightsStrip";
import { NutritionSpotlightSection } from "@/components/home/NutritionSpotlightSection";
import { PreparationShowcase } from "@/components/home/PreparationShowcase";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useProducts } from "@/hooks/useProducts";

export function HomeStorefrontView() {
  const { primaryProduct, isLoading, error, refetch } = useProducts();

  if (isLoading) {
    return <LoadingState variant="page" label="Loading AROWHEY++ storefront..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Catalog Service Unavailable"
        message={error.message}
        onRetry={() => void refetch()}
        showHomeLink={false}
      />
    );
  }

  if (!primaryProduct) {
    return (
      <EmptyState
        title="Catalog Coming Soon"
        description="No published products are currently available from the catalog API."
        actionHref="/shop"
        actionLabel="Check Shop"
      />
    );
  }

  return (
    <div>
      <HeroSection product={primaryProduct} />
      <NutritionalHighlightsStrip product={primaryProduct} />
      <BenefitsSplitSection product={primaryProduct} />
      <FormulationSection product={primaryProduct} />
      <PreparationShowcase product={primaryProduct} />
      <FlavourShowcase product={primaryProduct} />
      <NutritionSpotlightSection product={primaryProduct} />
      <IngredientsQualitySection product={primaryProduct} />
      <FaqSection product={primaryProduct} />
    </div>
  );
}
