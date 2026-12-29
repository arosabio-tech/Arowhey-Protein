import type { Metadata } from "next";
import { AccountSupportView } from "@/components/account/AccountSupportView";

export const metadata: Metadata = {
  title: "Customer Support | AROWHEY++",
  description:
    "Verified product support resources, FAQs, and regulatory contact details for AROWHEY++.",
};

export default function AccountSupportPage() {
  return <AccountSupportView />;
}
