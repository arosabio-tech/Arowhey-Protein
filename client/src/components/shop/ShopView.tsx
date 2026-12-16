"use client";

import { ProductCard } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useProducts } from "@/hooks/useProducts";

export function ShopView() {
  const { primaryProduct, isLoading, error, refetch } = useProducts();

  return (
    <div>
      {/* Editorial Shop Band */}
      <section className="bg-light border-b border-border-subtle py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="AROWHEY++ Storefront"
            title="Shop Our Flagship Protein"
            description="One pre-digested 80% concentrated whey protein formulation, offered in two confirmed flavours: Chocolate and Kesar Elaichi."
          />
        </Container>
      </section>

      <section className="bg-surface py-12 sm:py-16 lg:py-20">
        <Container>
          {isLoading && (
            <LoadingState variant="card" label="Loading AROWHEY++ product..." />
          )}

          {!isLoading && error && (
            <ErrorState
              title="Unable to Load Shop Catalog"
              message={error.message}
              onRetry={() => void refetch()}
            />
          )}

          {!isLoading && !error && !primaryProduct && (
            <EmptyState
              title="No Products Available"
              description="No published products are currently available in the store."
            />
          )}

          {!isLoading && !error && primaryProduct && (
            <ProductCard product={primaryProduct} />
          )}
        </Container>
      </section>
    </div>
  );
}
