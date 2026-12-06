import { describe, expect, it } from "vitest";
import { z } from "zod";
import { jsonRequest } from "@/test/http";
import { errorResponse, parseJsonBody } from "./http";

const schema = z.object({ name: z.string().min(1), quantity: z.number().int() });

describe("errorResponse", () => {
  it.each([
    ["invalid_request", 400],
    ["card_declined", 402],
    ["price_changed", 409],
    ["unknown_product", 422],
    ["invalid_card", 422],
    ["internal_error", 500],
  ] as const)("maps %s to HTTP %i", async (code, status) => {
    const response = errorResponse({ code, message: "Something went wrong." });
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({
      error: { code, message: "Something went wrong." },
    });
  });

  it("includes details when the failure has them", async () => {
    const response = errorResponse({
      code: "invalid_request",
      message: "Request body is not valid.",
      details: { issues: [{ path: "name", message: "Required" }] },
    });
    expect(await response.json()).toEqual({
      error: {
        code: "invalid_request",
        message: "Request body is not valid.",
        details: { issues: [{ path: "name", message: "Required" }] },
      },
    });
  });
});

describe("parseJsonBody", () => {
  it("returns the parsed data when the body is valid", async () => {
    const result = await parseJsonBody(jsonRequest("/x", { name: "mug", quantity: 2 }), schema);
    expect(result).toEqual({ ok: true, data: { name: "mug", quantity: 2 } });
  });

  it("rejects a body that is not JSON with a 400 envelope", async () => {
    const result = await parseJsonBody(jsonRequest("/x", "{not json"), schema);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(400);
    expect(await result.response.json()).toEqual({
      error: { code: "invalid_request", message: "Request body must be valid JSON." },
    });
  });

  it("reports issue paths and messages but never the submitted values", async () => {
    const secret = "SECRET-VALUE-12345";
    const result = await parseJsonBody(jsonRequest("/x", { name: "", quantity: secret }), schema);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(400);

    const text = await result.response.text();
    expect(text).not.toContain(secret);
    const body = JSON.parse(text) as {
      error: { details: { issues: { path: string; message: string }[] } };
    };
    expect(body.error.details.issues.map((issue) => issue.path)).toEqual(
      expect.arrayContaining(["name", "quantity"]),
    );
  });
});
