import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export function Footer() {
  const { footer } = HOMEPAGE_CONTENT;

  return (
    <footer className="mt-auto">
      <div className="bg-navy text-inverse">
        <Container className="py-14 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Brand & Intro */}
            <div className="space-y-4 lg:col-span-4">
              <div>
                <p className="text-2xl font-black tracking-[-0.03em] text-inverse">
                  {footer.brand}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  {footer.subHeading}
                </p>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-light/90">
                {footer.intro}
              </p>
              <p className="text-xs font-medium text-light/85">
                {footer.flavourLine}
              </p>
            </div>

            {/* Navigation Columns */}
            <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">Product</h3>
                <ul className="space-y-2.5 text-sm text-light/85">
                  {footer.productLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-primary transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">Explore</h3>
                <ul className="space-y-2.5 text-sm text-light/85">
                  {footer.exploreLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-primary transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">
                  Quality &amp; Regulatory
                </h3>
                <dl className="space-y-2 text-sm text-light/90">
                  {footer.regulatoryItems.map((item) => (
                    <div key={item.label}>
                      <dt className="text-xs text-light/70">{item.label}</dt>
                      <dd
                        className={
                          "mono" in item && item.mono
                            ? "font-mono text-xs text-primary"
                            : undefined
                        }
                      >
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Bottom Legal & Disclaimer Bar */}
      <div className="bg-light text-ink-secondary border-t border-border-subtle">
        <Container className="flex flex-col gap-2 py-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-semibold text-ink">{footer.footerTagline}</p>
            <p>{footer.disclaimer}</p>
          </div>
          <p className="shrink-0 font-medium text-ink">{footer.copyright}</p>
        </Container>
      </div>
    </footer>
  );
}
