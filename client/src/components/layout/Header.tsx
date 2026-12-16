"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Container } from "@/components/ui/Container";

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
    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
      {NAV_LINKS.map((link) => {
        const isActive =
          link.href === "/"
            ? pathname === "/"
            : !link.href.includes("#") && pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm font-medium transition-colors ${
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
    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/98 backdrop-blur">
      <Container className="flex h-[72px] items-center justify-between gap-4">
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

        <div className="flex items-center gap-2.5">
          <Link
            href="/shop"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover"
          >
            Shop
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink md:hidden"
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
          className="border-t border-border-subtle bg-surface md:hidden"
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
