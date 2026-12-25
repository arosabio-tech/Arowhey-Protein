import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getPasswordRequirementsStatus } from "../src/components/auth/PasswordChecklist";
import { ApiClientError } from "../src/lib/apiClient";
import {
  addressFormSchema,
  forgotPasswordFormSchema,
  loginFormSchema,
  otpVerifyFormSchema,
  registerFormSchema,
  resetPasswordFormSchema,
  resolveSafeNextPath,
} from "../src/lib/authValidation";
import { sanitizeClientErrorMessage } from "../src/lib/notifications";

describe("Frontend customer auth & address validation", () => {
  it("reports explicit empty-form errors for registration fields", () => {
    const emptyReg = registerFormSchema.safeParse({
      fullName: "",
      email: "",
      mobileNumber: "",
      password: "",
      confirmPassword: "",
    });
    assert.equal(emptyReg.success, false);
    if (!emptyReg.success) {
      const fields = new Set(emptyReg.error.issues.map((issue) => issue.path[0]));
      assert.deepEqual(
        fields,
        new Set(["fullName", "email", "mobileNumber", "password", "confirmPassword"]),
      );
    }
  });

  it("validates Indian mobile numbers, weak passwords, password confirmation, and safe redirects", () => {
    const validReg = registerFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      email: "NEHA@Example.COM ",
      mobileNumber: "9876543210",
      password: "Password123",
      confirmPassword: "Password123",
    });
    assert.equal(validReg.success, true);

    const badEmail = registerFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      email: "test@invalid",
      mobileNumber: "9876543210",
      password: "Password123",
      confirmPassword: "Password123",
    });
    assert.equal(badEmail.success, false);

    const badMobile = registerFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      email: "neha@example.com",
      mobileNumber: "1234567890",
      password: "Password123",
      confirmPassword: "Password123",
    });
    assert.equal(badMobile.success, false);

    const weakPassword = registerFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      email: "neha@example.com",
      mobileNumber: "9876543210",
      password: "weakpassword",
      confirmPassword: "weakpassword",
    });
    assert.equal(weakPassword.success, false);

    const mismatch = registerFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      email: "neha@example.com",
      mobileNumber: "9876543210",
      password: "Password123",
      confirmPassword: "Different123",
    });
    assert.equal(mismatch.success, false);

    const validLogin = loginFormSchema.safeParse({
      email: "neha@example.com",
      password: "Password123",
    });
    assert.equal(validLogin.success, true);

    assert.equal(resolveSafeNextPath("/checkout"), "/checkout");
    assert.equal(resolveSafeNextPath("//evil.example"), "/checkout");
    assert.equal(resolveSafeNextPath("https://evil.example"), "/checkout");
  });

  it("evaluates live password checklist requirements accurately", () => {
    const partial = getPasswordRequirementsStatus("abc", "abc");
    assert.equal(partial.find((r) => r.key === "length")?.met, false);
    assert.equal(partial.find((r) => r.key === "uppercase")?.met, false);
    assert.equal(partial.find((r) => r.key === "lowercase")?.met, true);
    assert.equal(partial.find((r) => r.key === "number")?.met, false);
    assert.equal(partial.find((r) => r.key === "match")?.met, true);

    const complete = getPasswordRequirementsStatus("Password123", "Password123");
    assert.equal(complete.every((r) => r.met), true);
  });

  it("validates OTP codes, forgot-password, reset-password, and 6-digit Indian PIN address schemas", () => {
    assert.equal(otpVerifyFormSchema.safeParse({ otp: "" }).success, false);
    assert.equal(otpVerifyFormSchema.safeParse({ otp: "12345" }).success, false);
    assert.equal(otpVerifyFormSchema.safeParse({ otp: "12ab56" }).success, false);
    assert.equal(otpVerifyFormSchema.safeParse({ otp: "482910" }).success, true);

    assert.equal(forgotPasswordFormSchema.safeParse({ email: "bad" }).success, false);
    assert.equal(
      forgotPasswordFormSchema.safeParse({ email: "user@example.com" }).success,
      true,
    );

    assert.equal(
      resetPasswordFormSchema.safeParse({
        password: "weak",
        confirmPassword: "weak",
      }).success,
      false,
    );
    assert.equal(
      resetPasswordFormSchema.safeParse({
        password: "Password123",
        confirmPassword: "Different123",
      }).success,
      false,
    );
    assert.equal(
      resetPasswordFormSchema.safeParse({
        password: "Password123",
        confirmPassword: "Password123",
      }).success,
      true,
    );

    const validAddress = addressFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      mobileNumber: "9876543210",
      houseFlatBuilding: "B-402 Green Valley",
      streetAreaLocality: "Baner Road",
      city: "Pune",
      state: "Maharashtra",
      pinCode: "411045",
      isDefault: true,
    });
    assert.equal(validAddress.success, true);

    const invalidPin = addressFormSchema.safeParse({
      fullName: "Neha Kulkarni",
      mobileNumber: "9876543210",
      houseFlatBuilding: "B-402 Green Valley",
      streetAreaLocality: "Baner Road",
      city: "Pune",
      state: "Maharashtra",
      pinCode: "011045",
    });
    assert.equal(invalidPin.success, false);
  });

  it("sanitizes 5xx and internal stack trace errors before toast display", () => {
    const serverCrash = new ApiClientError("Mongoose internal failure", 500, false);
    assert.equal(
      sanitizeClientErrorMessage(serverCrash, "Unable to create account. Please try again."),
      "Unable to create account. Please try again.",
    );

    const clientConflict = new ApiClientError(
      "An account with this email address already exists.",
      409,
      false,
    );
    assert.equal(
      sanitizeClientErrorMessage(clientConflict, "Fallback"),
      "An account with this email address already exists.",
    );

    const stackErr = new Error("TypeError: boom\n    at RegisterView (file.tsx:10)");
    assert.equal(
      sanitizeClientErrorMessage(stackErr, "Something went wrong. Please try again."),
      "Something went wrong. Please try again.",
    );
  });
});
