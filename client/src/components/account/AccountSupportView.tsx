import { Building2, HelpCircle, Info, LifeBuoy, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function AccountSupportView() {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      <section
        data-testid="account-support-overview"
        className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft sm:p-7 space-y-5 lg:col-span-7"
      >
        <div className="flex items-center gap-2.5 border-b border-border-subtle pb-4">
          <LifeBuoy className="h-5 w-5 text-navy" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Customer Support &amp; Product Guidance
            </h2>
            <p className="text-xs text-ink-muted">
              Verified product resources and company information for AROWHEY++.
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-ink-secondary">
          Looking for preparation instructions, ingredient disclosures, or nutritional values for AROWHEY++ Sugar-Free Whey Protein Powder? Explore our verified product documentation and frequently asked questions below.
        </p>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/#faq" variant="primary" size="md">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            Explore FAQs
          </ButtonLink>
          <ButtonLink
            href="/products/arowhey-sugar-free-whey-protein-powder"
            variant="outline"
            size="md"
            className="bg-surface"
          >
            View Product Details
          </ButtonLink>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface p-4 text-xs leading-relaxed text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
          <p>
            Official direct customer support email, phone number, and Contact Us page details are pending client confirmation and will be published here once confirmed.
          </p>
        </div>
      </section>

      <aside className="rounded-2xl border border-border-subtle bg-light p-6 shadow-soft space-y-4 lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3.5">
          <Building2 className="h-5 w-5 text-navy" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Verified Company &amp; Regulatory Details
          </h2>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="rounded-xl border border-border-subtle bg-surface p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Marketed By
            </dt>
            <dd className="mt-1 text-ink">
              <p className="font-semibold">Arosa Biotech Private Limited</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                23–24 Row House, Neelkanth Greens, Patlipada, Manpada, Thane (West), Maharashtra – 400610, India.
              </p>
            </dd>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Manufactured By
            </dt>
            <dd className="mt-1 text-ink">
              <p className="font-semibold">Stepan Lifesciences Pvt. Ltd.</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                Plot No. 184, Sector-6, IMT Manesar, Gurugram, Haryana – 122052.
              </p>
            </dd>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-3.5 flex items-center justify-between gap-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                FSSAI Licence Number
              </dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                10821999000478
              </dd>
            </div>
            <ShieldCheck className="h-5 w-5 text-navy" aria-hidden="true" />
          </div>
        </dl>
      </aside>
    </div>
  );
}
