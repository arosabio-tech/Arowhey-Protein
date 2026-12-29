"use client";

import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import {
  HeaderAuthControl,
  MobileAuthLinks,
} from "@/components/layout/HeaderAuthControl";
import { Container } from "@/components/ui/Container";
import { useCartCount } from "@/hooks/useCart";

const DEFAULT_PRODUCT_PATH = "/products/arowhey-sugar-free-whey-protein-powder";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Product Details", href: DEFAULT_PRODUCT_PATH },
  { label: "Nutrition", href: "/#nutrition" },
  { label: "How to Prepare", href: "/#prepare" },
  { label: "FAQ", href: "/#faq" },
];

function DesktopNavLinksWithActiveState() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
      {NAV_LINKS.map((link) => {
        const isActive =
          link.href === "/"
            ? pathname === "/"
            : !link.href.includes("#") && pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap text-sm font-medium transition-colors ${
              isActive
                ? "text-ink underline underline-offset-8 decoration-2 decoration-primary"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavLinksFallback() {
  return (
    <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="whitespace-nowrap text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function HeaderCartButton() {
  const { count } = useCartCount();

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-light"
    >
      <ShoppingBag className="h-4 w-4 text-ink" aria-hidden="true" />
      <span className="hidden sm:inline">Cart</span>
      <span
        data-testid="header-cart-count"
        className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-navy px-1.5 font-mono text-[11px] font-semibold text-inverse"
      >
        {count}
      </span>
    </Link>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/98 backdrop-blur">
      <Container className="flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex flex-col leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
        >
          <span className="text-xl font-black tracking-[-0.03em] text-ink sm:text-[22px]">
            AROWHEY++
          </span>
          <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            Arosa Biotech
          </span>
        </Link>

        <Suspense fallback={<DesktopNavLinksFallback />}>
          <DesktopNavLinksWithActiveState />
        </Suspense>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Suspense
            fallback={
              <Link
                href="/account"
                className="hidden h-10 items-center justify-center rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink lg:inline-flex"
              >
                Account
              </Link>
            }
          >
            <HeaderAuthControl />
          </Suspense>
          <HeaderCartButton />

          <Link
            href="/shop"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-3.5 sm:px-5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover"
          >
            Shop
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border-subtle bg-surface lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-light hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-light hover:text-ink"
            >
              Cart
            </Link>
            <Suspense
              fallback={
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-light hover:text-ink"
                >
                  Account
                </Link>
              }
            >
              <MobileAuthLinks onNavigate={() => setMobileMenuOpen(false)} />
            </Suspense>
            <div className="mt-2 border-t border-border-subtle pt-3">
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-navy"
              >
                Shop AROWHEY++
              </Link>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
