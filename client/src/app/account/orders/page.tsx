import type { Metadata } from "next";
import { OrderHistoryView } from "@/components/account/OrderHistoryView";

export const metadata: Metadata = {
  title: "Order History | AROWHEY++",
  description: "View your AROWHEY++ customer order history.",
};

export default function AccountOrdersPage() {
  return <OrderHistoryView />;
}
