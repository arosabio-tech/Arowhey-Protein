"use client";

import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { AddToCartControls } from "@/components/product/AddToCartControls";
import { BenefitsSection } from "@/components/product/BenefitsSection";
import { FeatureCards } from "@/components/product/FeatureCards";
import { FlavourSelector } from "@/components/product/FlavourSelector";
import { IngredientsSection } from "@/components/product/IngredientsSection";
import { NutritionTable } from "@/components/product/NutritionTable";
import { PreparationSteps } from "@/components/product/PreparationSteps";
import { PriceDisplay } from "@/components/product/PriceDisplay";
import { ProductGallery } from "@/components/product/ProductGallery";
import { SafetyInformation } from "@/components/product/SafetyInformation";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useProductBySlug } from "@/hooks/useProducts";
import { getAvailabilityLabel } from "@/lib/formatters";

export function ProductDetailView() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const slug = typeof params?.slug === "string" ? params.slug : "";
  const initialFlavour = searchParams.get("flavour") ?? undefined;

  const {
    product,
    selectedVariant,
    setSelectedVariant,
    isLoading,
    error,
    refetch,
  } = useProductBySlug(slug, initialFlavour);

  if (isLoading) {
    return <LoadingState variant="page" label="Loading product details..." />;
  }

  if (error) {
    return (
      <ErrorState
        title={error.statusCode === 404 ? "Product Not Found" : "Unable to Load Product"}
        message={error.message}
        onRetry={error.statusCode === 404 ? undefined : () => void refetch()}
      />
    );
  }

  if (!product) {
    return (
      <EmptyState
        title="Product Not Found"
        description="The requested product could not be found."
        actionHref="/shop"
        actionLabel="Back to Shop"
      />
    );
  }

  const handleSelectFlavour = (variantSlug: string) => {
    setSelectedVariant(variantSlug);
    if (typeof window !== "undefined") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("flavour", variantSlug);
      window.history.replaceState(null, "", nextUrl.toString());
    }
  };

  const descriptionParagraphs = product.description
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="border-b border-border-subtle bg-light">
        <Container className="flex flex-wrap items-center gap-2 py-3.5 text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/shop" className="hover:text-ink transition-colors">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-ink">{product.name}</span>
        </Container>
      </div>

      {/* Primary Product Showcase */}
      <section className="bg-surface py-6 sm:py-8 lg:py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <ProductGallery
                key={selectedVariant?.slug ?? "default"}
                productName={product.name}
                selectedVariant={selectedVariant}
                variantImages={selectedVariant?.images}
                productImages={product.images}
              />
            </div>

            <div className="space-y-7 lg:col-span-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="dark">{product.brand}</Badge>
                  <Badge tone="pill">{product.category}</Badge>
                </div>
                <h1 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.65rem]">
                  {product.name}
                </h1>
                {product.tagline && (
                  <p className="text-sm font-medium text-ink-secondary">{product.tagline}</p>
                )}
              </div>

              {selectedVariant && (
                <div className="border-y border-border-subtle py-5">
                  <PriceDisplay
                    mrp={selectedVariant.mrp}
                    currency={selectedVariant.currency}
                    sellingPrice={selectedVariant.sellingPrice}
                    discountedPrice={selectedVariant.discountedPrice}
                    pricingStatus={selectedVariant.pricingStatus}
                    variantSlug={selectedVariant.slug}
                    flavour={selectedVariant.flavour}
                  />
                </div>
              )}

              <FlavourSelector
                variants={product.variants}
                selectedSlug={selectedVariant?.slug ?? ""}
                onSelect={handleSelectFlavour}
              />

              <AddToCartControls
                key={selectedVariant?._id ?? "no-variant"}
                product={product}
                selectedVariant={selectedVariant}
              />

              {selectedVariant && (
                <div className="border-t border-border-subtle pt-5 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
                    Selected Variant Specifications
                  </p>
                  <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">Flavour</dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {selectedVariant.flavour}
                      </dd>
                    </div>
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">Net Weight</dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {selectedVariant.netWeight.value} {selectedVariant.netWeight.unit}
                      </dd>
                    </div>
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">Packaging</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {selectedVariant.packaging.description}
                      </dd>
                    </div>
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">SKU</dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-ink">
                        {selectedVariant.sku ?? "Pending confirmation"}
                      </dd>
                    </div>
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">Availability</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {getAvailabilityLabel(selectedVariant.availabilityStatus)}
                      </dd>
                    </div>
                    <div className="bg-light p-3.5">
                      <dt className="text-xs text-ink-muted">Stock Quantity</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {selectedVariant.stockQuantity !== null
                          ? selectedVariant.stockQuantity
                          : "Pending confirmation"}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              <div className="space-y-3 border-t border-border-subtle pt-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
                  About This Supplement
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {product.productTypes.map((type) => (
                    <Badge key={type} tone="outline">
                      {type}
                    </Badge>
                  ))}
                </div>
                <div className="space-y-2.5 pt-1 text-sm leading-relaxed text-ink-secondary">
                  {descriptionParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Shop
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Product Features */}
      <section className="border-t border-border-subtle bg-light py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading eyebrow="Key Features" title="Formulation Features" />
          <FeatureCards features={product.features} />
        </Container>
      </section>

      {/* Product Benefits */}
      <section className="border-t border-border-subtle bg-surface py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Benefits"
            title="Nutritional Support & Benefits"
          />
          <BenefitsSection benefits={product.benefits} />
        </Container>
      </section>

      {/* Nutritional Information, Vitamins & Minerals */}
      <section className="border-t border-border-subtle bg-light py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Nutrition Facts"
            title="Nutritional Information, Vitamins & Minerals"
          />
          <NutritionTable nutritionalInfo={product.nutritionalInfo} />
        </Container>
      </section>

      {/* Ingredients */}
      <section className="border-t border-border-subtle bg-surface py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading eyebrow="Composition" title="Ingredients" />
          <IngredientsSection ingredients={product.ingredients} />
        </Container>
      </section>

      {/* Serving & Preparation */}
      <section id="prepare" className="border-t border-border-subtle bg-light py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Serving & Preparation"
            title="Preparation Instructions & Recommended Usage"
            description={product.servingRecommendations.servingSizeNote}
          />
          <PreparationSteps
            steps={product.preparationInstructions}
            servingRecommendations={product.servingRecommendations}
          />
        </Container>
      </section>

      {/* Storage, Safety, Age Suitability & Manufacturer */}
      <section className="border-t border-border-subtle bg-surface py-14 sm:py-16">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Compliance & Storage"
            title="Safety, Storage & Manufacturer Details"
          />
          <SafetyInformation
            safetyInformation={product.safetyInformation}
            storageInstructions={product.storageInstructions}
            ageSuitability={product.ageSuitability}
            certificationsAndManufacturer={product.certificationsAndManufacturer}
          />
        </Container>
      </section>
    </div>
  );
}
