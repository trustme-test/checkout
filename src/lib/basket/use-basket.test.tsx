import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { basketStore } from "./basket-store";
import { useBasket } from "./use-basket";

describe("useBasket", () => {
  beforeEach(() => {
    window.localStorage.clear();
    basketStore.clear();
  });

  afterEach(() => {
    basketStore.clear();
  });

  it("starts empty and reports ready once mounted", () => {
    const { result } = renderHook(() => useBasket());
    expect(result.current.items).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.ready).toBe(true);
  });

  it("updates counts and quantities when items are added and changed", () => {
    const { result } = renderHook(() => useBasket());

    act(() => result.current.add("mug", 2));
    act(() => result.current.add("spoon"));

    expect(result.current.count).toBe(3);
    expect(result.current.quantityOf("mug")).toBe(2);
    expect(result.current.quantityOf("spoon")).toBe(1);
    expect(result.current.quantityOf("unknown")).toBe(0);

    act(() => result.current.setQuantity("mug", 5));
    expect(result.current.quantityOf("mug")).toBe(5);

    act(() => result.current.remove("spoon"));
    expect(result.current.quantityOf("spoon")).toBe(0);
    expect(result.current.count).toBe(5);
  });

  it("empties the basket on clear", () => {
    const { result } = renderHook(() => useBasket());
    act(() => result.current.add("mug"));
    act(() => result.current.clear());
    expect(result.current.items).toEqual([]);
    expect(result.current.count).toBe(0);
  });
});
