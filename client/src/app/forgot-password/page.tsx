import type { Metadata } from "next";
import { ForgotPasswordView } from "@/components/auth/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Forgot Password | AROWHEY++",
  description: "Request password recovery for your AROWHEY++ customer account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
