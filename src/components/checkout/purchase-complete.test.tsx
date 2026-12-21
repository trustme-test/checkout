import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { OrderConfirmation } from "@/lib/types";
import { PurchaseComplete } from "./purchase-complete";

const order: OrderConfirmation = {
  orderId: "ord_123",
  status: "confirmed",
  createdAt: "2026-12-21T12:00:00.000Z",
  currency: "EUR",
  lines: [
    {
      productId: "stoneware-mug",
      name: "Stoneware Mug, 300 ml",
      unitPrice: 1850,
      quantity: 1,
      lineTotal: 1850,
    },
  ],
  itemCount: 1,
  total: 1850,
  payment: { brand: "visa", last4: "4242" },
};

describe("PurchaseComplete", () => {
  it("confirms the purchase with the total, card and order number", () => {
    render(<PurchaseComplete order={order} />);

    expect(screen.getByRole("heading", { name: "Purchase done!" })).toBeInTheDocument();
    expect(screen.getByText("€18.50", { selector: "strong" })).toBeInTheDocument();
    expect(screen.getByText(/Visa ending in 4242/)).toBeInTheDocument();
    expect(screen.getByText("ord_123")).toBeInTheDocument();
  });

  it("shows the order summary for the purchased lines", () => {
    render(<PurchaseComplete order={order} />);

    expect(screen.getByRole("region", { name: "Order summary" })).toBeInTheDocument();
    expect(screen.getByText("Stoneware Mug, 300 ml")).toBeInTheDocument();
  });

  it("links back to the shop", () => {
    render(<PurchaseComplete order={order} />);

    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/");
  });

  it.each([
    ["mastercard", "Mastercard"],
    ["amex", "American Express"],
    ["unknown", "Card"],
  ] as const)("labels a %s card as %s", (brand, label) => {
    render(<PurchaseComplete order={{ ...order, payment: { brand, last4: "0005" } }} />);

    expect(screen.getByText(new RegExp(`${label} ending in 0005`))).toBeInTheDocument();
  });
});
