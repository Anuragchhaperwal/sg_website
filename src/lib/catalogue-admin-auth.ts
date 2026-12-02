import { timingSafeEqual } from "node:crypto";

function decodeBase64Password(value: string): string | null {
  const encoded = value.trim();
  if (
    !encoded ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
      encoded,
    )
  ) {
    return null;
  }

  const decoded = Buffer.from(encoded, "base64");
  if (decoded.toString("base64") !== encoded) {
    return null;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(decoded) || null;
  } catch {
    return null;
  }
}

export function authorizeCatalogueAdmin(request: Request): Response | null {
  const expectedUsername =
    process.env.CATALOGUE_ADMIN_USERNAME?.trim() || "admin";
  const encodedPassword = process.env.CATALOGUE_ADMIN_PASSWORD_BASE64;
  const expectedPassword = encodedPassword
    ? decodeBase64Password(encodedPassword)
    : process.env.CATALOGUE_ADMIN_PASSWORD;
  if (!expectedPassword) {
    return Response.json(
      {
        error: encodedPassword
          ? "Catalogue admin password configuration is invalid."
          : "Catalogue admin access is not configured.",
      },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization");
  const username =
    request.headers.get("x-catalogue-admin-username") ?? "";
  const password =
    authorization?.startsWith("Bearer ") === true
      ? authorization.slice("Bearer ".length)
      : "";
  const expectedUsernameBytes = Buffer.from(expectedUsername);
  const usernameBytes = Buffer.from(username);
  const expectedBytes = Buffer.from(expectedPassword);
  const passwordBytes = Buffer.from(password);
  const usernameMatches =
    expectedUsernameBytes.length === usernameBytes.length &&
    timingSafeEqual(expectedUsernameBytes, usernameBytes);
  const passwordMatches =
    expectedBytes.length === passwordBytes.length &&
    timingSafeEqual(expectedBytes, passwordBytes);

  if (!usernameMatches || !passwordMatches) {
    return Response.json(
      { error: "The admin username or password is incorrect." },
      { status: 401 },
    );
  }

  return null;
}
