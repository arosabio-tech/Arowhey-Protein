import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <div>
      <section className="border-b border-border-subtle bg-light py-10 sm:py-12">
        <Container>
          <div className="mx-auto max-w-xl text-center space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              {description}
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-surface py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-md rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft sm:p-8">
            {children}

            <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                Protected customer session
              </span>
              <Link
                href="/shop"
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
