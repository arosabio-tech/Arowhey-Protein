import { ShieldAlert } from "lucide-react";
import { AgeSuitability, CertificationsAndManufacturer } from "@/types/product";

interface SafetyInformationProps {
  safetyInformation: string[];
  storageInstructions: string[];
  ageSuitability?: AgeSuitability;
  certificationsAndManufacturer?: CertificationsAndManufacturer;
}

export function SafetyInformation({
  safetyInformation,
  storageInstructions,
  ageSuitability,
  certificationsAndManufacturer,
}: SafetyInformationProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="border-t-2 border-navy bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-navy" aria-hidden="true" />
          <h3 className="font-display text-2xl font-semibold text-ink">
            Safety &amp; Usage Guidance
          </h3>
        </div>

        <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
          {safetyInformation.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {ageSuitability && (
          <div className="space-y-2 border-t border-border-subtle pt-4 text-sm text-ink-secondary">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
              Age Suitability — {ageSuitability.suggestedWebsiteCategory}
            </p>
            <p>{ageSuitability.adultsGuidance}</p>
            <p>{ageSuitability.childrenGuidance}</p>
            <p>{ageSuitability.recoveryGuidance}</p>
          </div>
        )}
      </div>

      <div className="border-t-2 border-navy bg-surface p-6 sm:p-8 space-y-6">
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">
            Storage Instructions
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {storageInstructions.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {certificationsAndManufacturer && (
          <div className="border-t border-border-subtle pt-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
              Certifications &amp; Manufacturer Details
            </h3>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div className="bg-light p-3.5">
                <dt className="text-xs text-ink-muted">FSSAI Licence Number</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {certificationsAndManufacturer.fssaiLicenseNumber}
                </dd>
              </div>
              <div className="bg-light p-3.5">
                <dt className="text-xs text-ink-muted">Product Type</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {certificationsAndManufacturer.productType}
                </dd>
              </div>
              <div className="bg-light p-3.5">
                <dt className="text-xs text-ink-muted">Marketed By</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {certificationsAndManufacturer.marketedBy}
                </dd>
              </div>
              <div className="bg-light p-3.5">
                <dt className="text-xs text-ink-muted">Manufactured By</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {certificationsAndManufacturer.manufacturedBy}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
