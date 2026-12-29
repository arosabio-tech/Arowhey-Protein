import { Suspense, type ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light/55 flex items-center justify-center p-4">
          <Container className="max-w-lg">
            <LoadingState variant="card" label="Loading AROWHEY++ admin panel..." />
          </Container>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
