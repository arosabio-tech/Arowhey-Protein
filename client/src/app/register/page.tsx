import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterView } from "@/components/auth/RegisterView";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Create Account | AROWHEY++",
  description:
    "Create your AROWHEY++ customer account to manage Indian delivery addresses and checkout.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <LoadingState variant="card" label="Loading registration form..." />
        </Container>
      }
    >
      <RegisterView />
    </Suspense>
  );
}
