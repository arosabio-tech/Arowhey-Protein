import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Admin Sign In | AROWHEY++",
  description:
    "Sign in to the AROWHEY++ administration console with an authorised admin or staff account.",
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light/55 flex items-center justify-center p-4">
          <Container className="max-w-md">
            <LoadingState variant="card" label="Loading admin sign-in..." />
          </Container>
        </div>
      }
    >
      <AdminLoginView />
    </Suspense>
  );
}
