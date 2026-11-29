import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { listProducts } from "@/server/catalog";
import ShopPage from "./page";

describe("ShopPage", () => {
  it("lists every catalog product and an empty basket summary", async () => {
    const products = await listProducts();
    expect(products.length).toBeGreaterThan(0);

    render(await ShopPage());

    expect(screen.getByRole("heading", { name: "Shop" })).toBeInTheDocument();
    for (const product of products) {
      expect(screen.getByText(product.name)).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { name: "Your basket" })).toBeInTheDocument();
  });
});
