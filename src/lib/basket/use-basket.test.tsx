import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { basketStore } from "./basket-store";
import { useBasket } from "./use-basket";

describe("useBasket", () => {
  beforeEach(() => {
    basketStore.clear();
  });

  it("starts empty and becomes ready after mounting", () => {
    const { result } = renderHook(() => useBasket());

    expect(result.current.items).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.ready).toBe(true);
  });

  it("reflects items already in the store", () => {
    basketStore.add("stoneware-mug", 2);
    basketStore.add("hand-grinder", 1);

    const { result } = renderHook(() => useBasket());

    expect(result.current.count).toBe(3);
    expect(result.current.quantityOf("stoneware-mug")).toBe(2);
    expect(result.current.quantityOf("unknown-product")).toBe(0);
  });

  it("re-renders when the basket changes through the hook actions", () => {
    const { result } = renderHook(() => useBasket());

    act(() => result.current.add("stoneware-mug", 1));
    expect(result.current.count).toBe(1);

    act(() => result.current.setQuantity("stoneware-mug", 4));
    expect(result.current.quantityOf("stoneware-mug")).toBe(4);

    act(() => result.current.remove("stoneware-mug"));
    expect(result.current.count).toBe(0);
  });

  it("clears the basket", () => {
    basketStore.add("stoneware-mug", 2);
    const { result } = renderHook(() => useBasket());

    act(() => result.current.clear());

    expect(result.current.items).toEqual([]);
    expect(result.current.count).toBe(0);
  });
});
