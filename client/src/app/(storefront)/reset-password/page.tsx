import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordView } from "@/components/auth/ResetPasswordView";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Reset Password | AROWHEY++",
  description: "Set a new password for your AROWHEY++ customer account.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <LoadingState variant="card" label="Loading password reset form..." />
        </Container>
      }
    >
      <ResetPasswordView />
    </Suspense>
  );
}
