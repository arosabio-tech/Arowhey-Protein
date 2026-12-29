export type UserRole = "customer" | "admin" | "staff";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationOtpChallengeResult {
  verificationRequired: true;
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface VerifyRegistrationOtpPayload {
  email: string;
  otp: string;
}

export interface ResendRegistrationOtpPayload {
  email: string;
}

export interface ResendRegistrationOtpResult {
  resent: true;
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResult {
  emailAccepted: boolean;
  message: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface VerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyResetOtpResult {
  verified: boolean;
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  password: string;
  confirmPassword: string;
}

export type ServiceabilityStatus =
  | "pending_integration"
  | "serviceable"
  | "not_serviceable";

export interface CustomerAddress {
  id: string;
  fullName: string;
  mobileNumber: string;
  houseFlatBuilding: string;
  streetAreaLocality: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  serviceability: {
    provider: "shiprocket";
    status: ServiceabilityStatus;
    checkedAt: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AddressInputPayload {
  fullName: string;
  mobileNumber: string;
  houseFlatBuilding: string;
  streetAreaLocality: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface CheckoutValidationItemInput {
  variantId: string;
  quantity: number;
}

export interface ValidatedCheckoutItem {
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  flavour: string;
  variantSlug: string;
  sku: string | null;
  packDescription: string;
  quantity: number;
  mrp: number;
  unitSellingPrice: number;
  lineMrpTotal: number;
  lineSubtotal: number;
  currency: "INR";
}

export interface CheckoutValidationSummary {
  customer: Pick<AuthUser, "id" | "fullName" | "email" | "mobileNumber">;
  deliveryAddress: CustomerAddress;
  items: ValidatedCheckoutItem[];
  pricing: {
    currency: "INR";
    totalPacks: number;
    mrpTotal: number;
    subtotal: number;
    savingsTotal: number;
    shippingCharge: number | null;
    grandTotal: number | null;
    pricingAuthority: "server";
  };
  shipping: {
    provider: "shiprocket";
    status: "pending_integration";
    pinCode: string;
    amount: number | null;
    currency: "INR";
    estimatedDeliveryDays: null;
    message: string;
  };
  payment: {
    provider: "razorpay";
    status: "pending_integration";
    readyForPayment: false;
  };
  orderCreationAllowed: false;
}

export interface AdminPlannedModule {
  id: string;
  label: string;
  description: string;
  status: "active" | "upcoming";
  phaseLabel: string;
  href: string | null;
}

export interface AdminDashboardOverview {
  admin: AuthUser;
  phase: {
    code: "phase_1";
    title: string;
    summary: string;
  };
  modules: AdminPlannedModule[];
}

export type AdminSessionStatus =
  | "unknown"
  | "authorized"
  | "forbidden"
  | "unauthenticated"
  | "error";
