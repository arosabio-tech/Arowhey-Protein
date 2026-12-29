import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin Dashboard | AROWHEY++",
  description:
    "Protected AROWHEY++ administrative workspace and module overview.",
};

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      <AdminDashboardView />
    </AdminShell>
  );
}
