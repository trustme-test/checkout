import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CardBrand, OrderConfirmation } from "@/lib/types";
import { PurchaseComplete } from "./purchase-complete";

function order(brand: CardBrand, overrides: Partial<OrderConfirmation> = {}): OrderConfirmation {
  return {
    orderId: "ord_123",
    status: "confirmed",
    createdAt: "2026-12-06T12:00:00.000Z",
    currency: "EUR",
    itemCount: 1,
    total: 1490,
    lines: [
      { productId: "mug", name: "Enamel mug", unitPrice: 1490, quantity: 1, lineTotal: 1490 },
    ],
    payment: { brand, last4: "4242" },
    ...overrides,
  };
}

describe("PurchaseComplete", () => {
  it("confirms the payment with the total, card brand, last four digits and order number", () => {
    render(<PurchaseComplete order={order("visa")} />);

    expect(screen.getByRole("heading", { name: "Purchase done!" })).toBeInTheDocument();
    expect(screen.getByText("€14.90", { selector: "strong" })).toBeInTheDocument();
    expect(screen.getByText(/Visa ending in 4242 was approved\./)).toBeInTheDocument();
    expect(screen.getByText("ord_123")).toBeInTheDocument();
  });

  it.each([
    ["mastercard", "Mastercard"],
    ["amex", "American Express"],
    ["unknown", "Card"],
  ] as const)("labels a %s payment as %s", (brand, label) => {
    render(<PurchaseComplete order={order(brand)} />);
    expect(screen.getByText(new RegExp(`${label} ending in 4242`))).toBeInTheDocument();
  });

  it("links back to the shop and shows the order summary", () => {
    render(<PurchaseComplete order={order("visa")} />);
    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("region", { name: "Order summary" })).toBeInTheDocument();
  });
});
