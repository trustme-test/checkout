import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Quote } from "@/lib/types";
import { OrderSummary } from "./order-summary";

const quote: Pick<Quote, "lines" | "total" | "currency"> = {
  currency: "EUR",
  lines: [
    {
      productId: "stoneware-mug",
      name: "Stoneware Mug, 300 ml",
      unitPrice: 1850,
      quantity: 2,
      lineTotal: 3700,
    },
    {
      productId: "hand-grinder",
      name: "Hand Grinder",
      unitPrice: 4500,
      quantity: 1,
      lineTotal: 4500,
    },
  ],
  total: 8200,
};

describe("OrderSummary", () => {
  it("lists each line with its quantity, unit price and line total", () => {
    render(<OrderSummary quote={quote} />);

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText("Stoneware Mug, 300 ml")).toBeInTheDocument();
    expect(within(items[0]).getByText("2 × €18.50")).toBeInTheDocument();
    expect(within(items[0]).getByText("€37.00")).toBeInTheDocument();
    expect(within(items[1]).getByText("1 × €45.00")).toBeInTheDocument();
  });

  it("shows free delivery and the order total", () => {
    render(<OrderSummary quote={quote} />);

    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getByTestId("order-total")).toHaveTextContent("€82.00");
  });

  it("is labelled by its heading", () => {
    render(<OrderSummary quote={quote} />);

    expect(screen.getByRole("region", { name: "Order summary" })).toBeInTheDocument();
  });
});
