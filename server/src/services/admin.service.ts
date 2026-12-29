import type { SafeUser } from "../models/user.model";

export interface AdminPlannedModule {
  id: string;
  label: string;
  description: string;
  status: "active" | "upcoming";
  phaseLabel: string;
  href: string | null;
}

export interface AdminDashboardOverview {
  admin: SafeUser;
  phase: {
    code: "phase_1";
    title: string;
    summary: string;
  };
  modules: AdminPlannedModule[];
}

export function buildAdminDashboardOverview(admin: SafeUser): AdminDashboardOverview {
  return {
    admin,
    phase: {
      code: "phase_1",
      title: "Admin Authentication & Protected Admin Layout",
      summary:
        "Administrative authentication, backend role-based access control, and the foundational navigation workspace are active. Store management modules will be unlocked in subsequent phases.",
    },
    modules: [
      {
        id: "dashboard",
        label: "Dashboard",
        description: "Administrative session overview and workspace navigation.",
        status: "active",
        phaseLabel: "Phase 1 (Active)",
        href: "/admin",
      },
      {
        id: "products",
        label: "Products",
        description: "Manage AROWHEY++ product details, nutrition tables, and publishing.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "variants",
        label: "Variants",
        description: "Configure flavours, SKUs, pricing, and variant media assets.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "inventory",
        label: "Inventory",
        description: "Track and adjust available sachet pack stock levels.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "customers",
        label: "Customers",
        description: "View verified customer profiles and delivery address books.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "coupons",
        label: "Coupons & Discounts",
        description: "Create and govern promotional codes and discount eligibility.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "staff",
        label: "Staff & Permissions",
        description: "Manage staff access and administrative role assignments.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
      {
        id: "settings",
        label: "Settings",
        description: "Configure operational storefront, shipping, and security defaults.",
        status: "upcoming",
        phaseLabel: "Upcoming Phase",
        href: null,
      },
    ],
  };
}
