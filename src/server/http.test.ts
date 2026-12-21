import { describe, expect, it } from "vitest";
import { z } from "zod";
import { jsonRequest } from "@/test/http";
import { errorResponse, parseJsonBody } from "./http";

const schema = z.object({ productId: z.string().min(1), quantity: z.number().int().positive() });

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

  it("keeps details in the error envelope", async () => {
    const response = errorResponse({
      code: "invalid_request",
      message: "Request body is not valid.",
      details: { issues: [{ path: "quantity", message: "Too small" }] },
    });

    expect((await response.json()).error.details).toEqual({
      issues: [{ path: "quantity", message: "Too small" }],
    });
  });
});

describe("parseJsonBody", () => {
  it("returns the parsed data for a valid body", async () => {
    const result = await parseJsonBody(
      jsonRequest("/api/quote", { productId: "stoneware-mug", quantity: 2 }),
      schema,
    );

    expect(result).toEqual({ ok: true, data: { productId: "stoneware-mug", quantity: 2 } });
  });

  it("rejects a body that is not valid JSON with a 400 envelope", async () => {
    const result = await parseJsonBody(jsonRequest("/api/quote", "{not json"), schema);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(400);
    expect(await result.response.json()).toEqual({
      error: { code: "invalid_request", message: "Request body must be valid JSON." },
    });
  });

  it("reports schema issues by path and message without echoing submitted values", async () => {
    const result = await parseJsonBody(
      jsonRequest("/api/quote", { productId: "", quantity: 2.5 }),
      schema,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(400);

    const body = await result.response.json();
    expect(body.error.code).toBe("invalid_request");
    expect(body.error.message).toBe("Request body is not valid.");
    expect(body.error.details.issues.map((issue: { path: string }) => issue.path)).toEqual([
      "productId",
      "quantity",
    ]);
    expect(JSON.stringify(body)).not.toContain("2.5");
  });
});
