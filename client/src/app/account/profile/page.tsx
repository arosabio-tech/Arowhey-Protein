import type { Metadata } from "next";
import { AccountProfileView } from "@/components/account/AccountProfileView";

export const metadata: Metadata = {
  title: "Account Details & Addresses | AROWHEY++",
  description:
    "View your AROWHEY++ personal details and manage saved Indian delivery addresses.",
};

export default function AccountProfilePage() {
  return <AccountProfileView />;
}
