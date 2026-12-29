import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Layers,
  LayoutDashboard,
  Package,
  Settings,
  TicketPercent,
  UserCog,
  Users,
} from "lucide-react";
import type { UserRole } from "@/types/auth";

export interface AdminNavItem {
  id: string;
  label: string;
  description: string;
  href: string | null;
  icon: LucideIcon;
  status: "active" | "upcoming";
  phaseBadge: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Administrative overview, active session details, and module directory.",
    href: "/admin",
    icon: LayoutDashboard,
    status: "active",
    phaseBadge: "Active",
  },
  {
    id: "products",
    label: "Products",
    description: "Manage AROWHEY++ product records, nutrition specs, and publication.",
    href: null,
    icon: Package,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "variants",
    label: "Variants",
    description: "Manage flavours, SKUs, pricing, and variant media.",
    href: null,
    icon: Layers,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "inventory",
    label: "Inventory",
    description: "Track and adjust available sachet pack stock quantities.",
    href: null,
    icon: Boxes,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "customers",
    label: "Customers",
    description: "Review verified customer accounts and delivery addresses.",
    href: null,
    icon: Users,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "coupons",
    label: "Coupons & Discounts",
    description: "Configure promotional codes and discount eligibility.",
    href: null,
    icon: TicketPercent,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "staff",
    label: "Staff & Permissions",
    description: "Manage administrative team accounts and role permissions.",
    href: null,
    icon: UserCog,
    status: "upcoming",
    phaseBadge: "Soon",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Configure operational storefront and security settings.",
    href: null,
    icon: Settings,
    status: "upcoming",
    phaseBadge: "Soon",
  },
];

export function getAdminInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatAdminRoleLabel(role: UserRole): string {
  if (role === "admin") return "Admin";
  if (role === "staff") return "Staff";
  return "Customer";
}
