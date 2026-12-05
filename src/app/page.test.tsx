import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { basketStore } from "@/lib/basket/basket-store";
import { listProducts } from "@/server/catalog";
import ShopPage from "./page";

describe("ShopPage", () => {
  beforeEach(() => {
    basketStore.clear();
  });

  it("lists every product from the catalog next to the basket", async () => {
    const products = await listProducts();
    render(await ShopPage());

    expect(screen.getByRole("heading", { name: "Shop", level: 1 })).toBeInTheDocument();
    for (const product of products) {
      expect(screen.getByRole("heading", { name: product.name })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { name: "Your basket" })).toBeInTheDocument();
  });
});
