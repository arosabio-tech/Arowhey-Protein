import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="mt-auto">
      <div className="bg-navy text-inverse">
        <Container className="py-14 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Brand & Contact Placeholder */}
            <div className="space-y-4 lg:col-span-4">
              <div>
                <p className="text-2xl font-black tracking-[-0.03em] text-inverse">
                  AROWHEY++
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Protein for Every Body
                </p>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-light/90">
                80% concentrated pre-digested whey protein supplement with enhanced pepsin, 9 essential amino acids, and essential vitamins and minerals in convenient 33.3 g sachets.
              </p>
              <div className="rounded-lg border border-light/20 bg-slate/45 p-4 text-xs text-light/90 space-y-1">
                <p className="font-semibold text-inverse">Customer Support</p>
                <p>Official support email &amp; phone pending client confirmation.</p>
                <p className="text-light/75">Marketed by: Arosa Biotech Private Limited</p>
              </div>
            </div>

            {/* Navigation Columns */}
            <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">Product</h3>
                <ul className="space-y-2.5 text-sm text-light/85">
                  <li>
                    <Link href="/shop" className="hover:text-primary transition-colors">
                      Shop AROWHEY++
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/products/arowhey-sugar-free-whey-protein-powder"
                      className="hover:text-primary transition-colors"
                    >
                      Product Overview
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/products/arowhey-sugar-free-whey-protein-powder?flavour=chocolate"
                      className="hover:text-primary transition-colors"
                    >
                      Chocolate Flavour
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/products/arowhey-sugar-free-whey-protein-powder?flavour=kesar-elaichi"
                      className="hover:text-primary transition-colors"
                    >
                      Kesar Elaichi Flavour
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">Explore</h3>
                <ul className="space-y-2.5 text-sm text-light/85">
                  <li>
                    <Link href="/#benefits" className="hover:text-primary transition-colors">
                      Benefits &amp; Features
                    </Link>
                  </li>
                  <li>
                    <Link href="/#formulation" className="hover:text-primary transition-colors">
                      Formulation
                    </Link>
                  </li>
                  <li>
                    <Link href="/#prepare" className="hover:text-primary transition-colors">
                      How to Prepare
                    </Link>
                  </li>
                  <li>
                    <Link href="/#nutrition" className="hover:text-primary transition-colors">
                      Nutrition Facts
                    </Link>
                  </li>
                  <li>
                    <Link href="/#faq" className="hover:text-primary transition-colors">
                      FAQ
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-inverse">Quality &amp; Regulatory</h3>
                <dl className="space-y-2 text-sm text-light/90">
                  <div>
                    <dt className="text-xs text-light/70">Marketed by</dt>
                    <dd>Arosa Biotech Private Limited</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-light/70">Manufactured by</dt>
                    <dd>Srijan Lifesciences Pvt. Ltd.</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-light/70">FSSAI Licence Number</dt>
                    <dd className="font-mono text-xs text-primary">10821999000478</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-light/70">Category</dt>
                    <dd>Dietary Health Supplement</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Bottom Legal & Disclaimer Bar */}
      <div className="bg-light text-ink-secondary border-t border-border-subtle">
        <Container className="flex flex-col gap-2 py-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            Dietary Health Supplement, Not for Medicinal Use. Not intended to diagnose, treat, cure or prevent any disease.
          </p>
          <p className="shrink-0 font-medium text-ink">
            &copy; 2026 Arosa Biotech Private Limited.
          </p>
        </Container>
      </div>
    </footer>
  );
}
