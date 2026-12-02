import { afterEach, describe, expect, it, vi } from "vitest";
import { authorizeCatalogueAdmin } from "../src/lib/catalogue-admin-auth";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("authorizeCatalogueAdmin", () => {
  it("uses admin as the default username with a Base64 password", () => {
    vi.stubEnv("CATALOGUE_ADMIN_USERNAME", "");
    vi.stubEnv(
      "CATALOGUE_ADMIN_PASSWORD_BASE64",
      Buffer.from("test-password").toString("base64"),
    );
    const request = new Request("http://localhost", {
      headers: {
        Authorization: "Bearer test-password",
        "X-Catalogue-Admin-Username": "admin",
      },
    });

    expect(authorizeCatalogueAdmin(request)).toBeNull();
  });

  it("rejects an incorrect username or password", () => {
    vi.stubEnv("CATALOGUE_ADMIN_USERNAME", "admin");
    vi.stubEnv(
      "CATALOGUE_ADMIN_PASSWORD_BASE64",
      Buffer.from("test-password").toString("base64"),
    );
    const request = new Request("http://localhost", {
      headers: {
        Authorization: "Bearer wrong-password",
        "X-Catalogue-Admin-Username": "wrong-user",
      },
    });

    expect(authorizeCatalogueAdmin(request)).toMatchObject({ status: 401 });
  });

  it("reports missing password configuration", () => {
    vi.stubEnv("CATALOGUE_ADMIN_PASSWORD_BASE64", "");
    vi.stubEnv("CATALOGUE_ADMIN_PASSWORD", "");

    expect(authorizeCatalogueAdmin(new Request("http://localhost"))).toMatchObject({
      status: 503,
    });
  });

  it("rejects invalid Base64 password configuration", () => {
    vi.stubEnv("CATALOGUE_ADMIN_PASSWORD_BASE64", "not-base64");

    expect(authorizeCatalogueAdmin(new Request("http://localhost"))).toMatchObject({
      status: 503,
    });
  });

  it("continues accepting the legacy plain password setting", () => {
    vi.stubEnv("CATALOGUE_ADMIN_PASSWORD_BASE64", "");
    vi.stubEnv("CATALOGUE_ADMIN_PASSWORD", "legacy-password");
    const request = new Request("http://localhost", {
      headers: {
        Authorization: "Bearer legacy-password",
        "X-Catalogue-Admin-Username": "admin",
      },
    });

    expect(authorizeCatalogueAdmin(request)).toBeNull();
  });
});
