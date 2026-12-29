import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ADMIN_NAV_ITEMS,
  formatAdminRoleLabel,
  getAdminInitials,
} from "../src/components/admin/adminNavigation";
import {
  isAdminPanelRole,
  resolveSafeAdminNextPath,
} from "../src/lib/authValidation";
import { useAuthStore } from "../src/stores/authStore";

describe("Admin panel role helpers, navigation & redirect guards", () => {
  it("authorises admin and staff roles only and rejects customer or unknown roles", () => {
    assert.equal(isAdminPanelRole("admin"), true);
    assert.equal(isAdminPanelRole("staff"), true);
    assert.equal(isAdminPanelRole("customer"), false);
    assert.equal(isAdminPanelRole(null), false);
    assert.equal(isAdminPanelRole(undefined), false);
    assert.equal(isAdminPanelRole("super_admin"), false);
  });

  it("restricts post-login admin redirects to safe /admin paths without login loops", () => {
    assert.equal(resolveSafeAdminNextPath("/admin"), "/admin");
    assert.equal(
      resolveSafeAdminNextPath("/admin?section=overview"),
      "/admin?section=overview",
    );
    assert.equal(resolveSafeAdminNextPath("/admin/login"), "/admin");
    assert.equal(
      resolveSafeAdminNextPath("/admin/login?next=/admin"),
      "/admin",
    );
    assert.equal(resolveSafeAdminNextPath("/account"), "/admin");
    assert.equal(resolveSafeAdminNextPath("//evil.example/admin"), "/admin");
    assert.equal(resolveSafeAdminNextPath("https://evil.example"), "/admin");
    assert.equal(resolveSafeAdminNextPath("/administrator"), "/admin");
  });

  it("defines the 8 foundational sidebar navigation entries with only Dashboard active", () => {
    const labels = ADMIN_NAV_ITEMS.map((item) => item.label);
    assert.deepEqual(labels, [
      "Dashboard",
      "Products",
      "Variants",
      "Inventory",
      "Customers",
      "Coupons & Discounts",
      "Staff & Permissions",
      "Settings",
    ]);

    const activeItems = ADMIN_NAV_ITEMS.filter((item) => item.status === "active");
    assert.equal(activeItems.length, 1);
    assert.equal(activeItems[0]?.href, "/admin");

    const upcomingItems = ADMIN_NAV_ITEMS.filter(
      (item) => item.status === "upcoming",
    );
    assert.equal(upcomingItems.length, 7);
    assert.ok(upcomingItems.every((item) => item.href === null));
  });

  it("formats admin initials and role labels cleanly", () => {
    assert.equal(getAdminInitials("Arosa Admin"), "AA");
    assert.equal(getAdminInitials("Aman"), "AM");
    assert.equal(getAdminInitials(""), "AD");
    assert.equal(formatAdminRoleLabel("admin"), "Admin");
    assert.equal(formatAdminRoleLabel("staff"), "Staff");
    assert.equal(formatAdminRoleLabel("customer"), "Customer");
  });

  it("clears auth and admin session status safely on clearUserState", () => {
    useAuthStore.setState({
      user: {
        id: "admin-1",
        fullName: "Admin User",
        email: "admin@example.com",
        mobileNumber: "9800000001",
        role: "admin",
        isActive: true,
        isEmailVerified: true,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      isInitialized: true,
      adminSessionStatus: "authorized",
      adminSessionError: null,
    });

    useAuthStore.getState().clearUserState();
    const state = useAuthStore.getState();
    assert.equal(state.user, null);
    assert.equal(state.adminSessionStatus, "unauthenticated");
  });
});
