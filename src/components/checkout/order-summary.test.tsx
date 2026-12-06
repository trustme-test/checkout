import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Quote } from "@/lib/types";
import { OrderSummary } from "./order-summary";

const quote: Quote = {
  currency: "EUR",
  itemCount: 3,
  total: 3490,
  lines: [
    { productId: "mug", name: "Enamel mug", unitPrice: 1490, quantity: 2, lineTotal: 2980 },
    { productId: "spoon", name: "Wooden spoon", unitPrice: 510, quantity: 1, lineTotal: 510 },
  ],
};

describe("OrderSummary", () => {
  it("lists each line with its quantity, unit price and line total", () => {
    render(<OrderSummary quote={quote} />);
    const list = screen.getByRole("list");
    const items = within(list).getAllByRole("listitem");

    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText("Enamel mug")).toBeInTheDocument();
    expect(within(items[0]).getByText("2 × €14.90")).toBeInTheDocument();
    expect(within(items[0]).getByText("€29.80")).toBeInTheDocument();
    expect(within(items[1]).getByText("Wooden spoon")).toBeInTheDocument();
    expect(within(items[1]).getByText("1 × €5.10")).toBeInTheDocument();
    expect(within(items[1]).getByText("€5.10")).toBeInTheDocument();
  });

  it("shows free delivery and the total", () => {
    render(<OrderSummary quote={quote} />);
    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getByTestId("order-total")).toHaveTextContent("€34.90");
  });
});
