import type { Metadata } from "next";
import { AccountDashboardView } from "@/components/account/AccountDashboardView";

export const metadata: Metadata = {
  title: "My Account | AROWHEY++",
  description:
    "Manage your AROWHEY++ customer account overview, order history, and saved Indian delivery addresses.",
};

export default function AccountDashboardPage() {
  return <AccountDashboardView />;
}
