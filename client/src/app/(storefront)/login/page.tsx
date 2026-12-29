import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/components/auth/LoginView";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Sign In | AROWHEY++",
  description: "Sign in to your AROWHEY++ customer account for secure checkout.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <LoadingState variant="card" label="Loading sign-in form..." />
        </Container>
      }
    >
      <LoginView />
    </Suspense>
  );
}
