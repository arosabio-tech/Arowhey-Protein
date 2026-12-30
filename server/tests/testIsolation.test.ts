import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveIsolatedTestMongoUri } from "./testDb";

describe("Integration Test Database Isolation Guard", () => {
  it("fails safely when TEST_MONGODB_URI is missing and never falls back to MONGODB_URI", () => {
    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce_test",
          testMongoUri: undefined,
          prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
        }),
      /TEST_MONGODB_URI must be configured.*Fallback to MONGODB_URI is strictly disabled/i,
    );

    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce_test",
          testMongoUri: "   ",
          prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
        }),
      /TEST_MONGODB_URI must be configured/i,
    );
  });

  it("rejects TEST_MONGODB_URI matching MONGODB_URI or targeting the same database", () => {
    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce_test",
          testMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
          prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
        }),
      /must not match MONGODB_URI/i,
    );

    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce_test",
          testMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce?retryWrites=true",
          prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
        }),
      /targets the same database/i,
    );
  });

  it("rejects sharing the same Atlas SRV cluster host as MONGODB_URI", () => {
    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce_test",
          testMongoUri: "mongodb+srv://testuser:testpass@cluster0.example.mongodb.net/arowhey_test",
          prodMongoUri: "mongodb+srv://produser:prodpass@cluster0.example.mongodb.net/arowhey_prod",
        }),
      /same mongodb\+srv cluster host/i,
    );
  });

  it("assigns isolated per-suite *_test database names when TEST_MONGODB_URI is valid", () => {
    const resolved = resolveIsolatedTestMongoUri({
      suiteDbName: "arowhey_protein_ecommerce_admin_test",
      testMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce_test",
      prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
    });

    assert.equal(resolved, "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce_admin_test");
  });

  it("rejects non-test suite database names", () => {
    assert.throws(
      () =>
        resolveIsolatedTestMongoUri({
          suiteDbName: "arowhey_protein_ecommerce",
          testMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce_test",
          prodMongoUri: "mongodb://127.0.0.1:27017/arowhey_protein_ecommerce",
        }),
      /Expected an isolated \*_test database name/i,
    );
  });
});
