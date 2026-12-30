import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { getAvailabilityLabel } from "@/lib/formatters";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";
import { PriceDisplay } from "./PriceDisplay";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryVariant = product.variants[0] ?? null;
  const officialImage =
    product.images.find((img) => img.isPrimary) ??
    product.images[0] ??
    primaryVariant?.images[0] ??
    null;

  const displayUrl = officialImage?.url ?? EDITORIAL_MEDIA_SLOTS.heroChocolate;
  const isOfficial = Boolean(officialImage?.url);

  const packSummary = primaryVariant
    ? `${primaryVariant.netWeight.value} ${primaryVariant.netWeight.unit} (${primaryVariant.packaging.description})`
    : "300 g (9 individual sachets)";

  return (
    <article className="grid overflow-hidden rounded-xl border border-border-subtle bg-light shadow-card lg:grid-cols-12">
      {/* Left Photography-Led Visual Area */}
      <div className="relative min-h-[360px] bg-light sm:min-h-[440px] lg:col-span-6">
        <Image
          src={displayUrl}
          alt={officialImage?.alt || `${product.name} editorial visual`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={`object-cover ${isOfficial ? "" : "object-[74%_center]"}`}
          priority
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-navy/65 via-transparent to-transparent"
        />
        <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-2 text-xs text-inverse">
          <span className="rounded-full bg-navy/90 px-3 py-1 font-medium backdrop-blur-sm">
            {packSummary}
          </span>
          {!isOfficial && (
            <span className="rounded-full bg-slate/90 px-3 py-1 text-[11px] backdrop-blur-sm">
              Editorial visual · Official pack photography pending
            </span>
          )}
        </div>
      </div>

      {/* Right Editorial Information & CTA */}
      <div className="flex flex-col justify-between space-y-6 p-7 sm:p-10 lg:col-span-6 lg:p-12">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="dark">{product.brand}</Badge>
            <Badge tone="outline">{product.category}</Badge>
          </div>

          <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl">
            {product.name}
          </h2>

          {product.tagline && (
            <p className="text-sm font-medium text-ink-secondary">{product.tagline}</p>
          )}

          <p className="text-base leading-relaxed text-ink-secondary">
            {product.description.split("\n\n")[0]}
          </p>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Confirmed Flavours ({product.variants.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <Badge key={variant._id} tone="outline" className="bg-surface">
                  <span className="font-semibold text-ink">{variant.flavour}</span>
                  <span className="text-ink-muted">·</span>
                  <span className="text-[11px]">
                    {getAvailabilityLabel(variant.availabilityStatus)}
                  </span>
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 border-t border-border-subtle pt-5">
          {primaryVariant && (
            <PriceDisplay
              mrp={primaryVariant.mrp}
              currency={primaryVariant.currency}
              sellingPrice={primaryVariant.sellingPrice}
              discountedPrice={primaryVariant.discountedPrice}
              pricingStatus={primaryVariant.pricingStatus}
              variantSlug={primaryVariant.slug}
              flavour={primaryVariant.flavour}
              compact
            />
          )}

          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink
              href={`/products/${product.slug}`}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              View Product Details
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </div>
    </article>
  );
}
