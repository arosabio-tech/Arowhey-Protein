import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Checkout | AROWHEY++",
  description:
    "Authenticated customer checkout with delivery address selection and server-side cart validation.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <LoadingState variant="card" label="Loading protected checkout..." />
        </Container>
      }
    >
      <CheckoutView />
    </Suspense>
  );
}
