import { Suspense, type ReactNode } from "react";
import { AccountShell } from "@/components/account/AccountShell";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <LoadingState variant="card" label="Loading customer account..." />
        </Container>
      }
    >
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
