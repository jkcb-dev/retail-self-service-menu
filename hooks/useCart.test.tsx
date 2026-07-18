import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useCart } from "./useCart";

beforeEach(() => {
  window.localStorage.clear();
});

describe("useCart", () => {
  it("starts empty for a restaurant with no stored cart", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));
    expect(result.current.total).toBe(0);
  });

  it("adds a new item", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));

    act(() => {
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 2);
    });

    expect(result.current.items).toEqual([
      { productId: "p1", name: "Margherita", unitPrice: 120, quantity: 2 },
    ]);
    expect(result.current.total).toBe(240);
  });

  it("increments quantity when adding the same product twice", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));

    act(() => {
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
  });

  it("updateQuantity removes the item when set to zero", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));

    act(() => {
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
    });
    act(() => {
      result.current.updateQuantity("p1", 0);
    });

    expect(result.current.items).toEqual([]);
  });

  it("removeItem removes a specific product", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));

    act(() => {
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
      result.current.addItem({ productId: "p2", name: "Pepperoni", unitPrice: 140 }, 1);
    });
    act(() => {
      result.current.removeItem("p1");
    });

    expect(result.current.items.map((i) => i.productId)).toEqual(["p2"]);
  });

  it("clear empties the cart", async () => {
    const { result } = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(result.current.items).toEqual([]));

    act(() => {
      result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
    });
    act(() => {
      result.current.clear();
    });

    expect(result.current.items).toEqual([]);
  });

  it("persists the cart across remounts for the same restaurant slug", async () => {
    const first = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(first.result.current.items).toEqual([]));

    act(() => {
      first.result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 3);
    });
    first.unmount();

    const second = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(second.result.current.items).toHaveLength(1));
    expect(second.result.current.items[0].quantity).toBe(3);
  });

  it("does not leak cart items between two different restaurant slugs", async () => {
    const pizzaCart = renderHook(() => useCart("pizza-house"));
    await waitFor(() => expect(pizzaCart.result.current.items).toEqual([]));
    act(() => {
      pizzaCart.result.current.addItem({ productId: "p1", name: "Margherita", unitPrice: 120 }, 1);
    });

    const tacoCart = renderHook(() => useCart("taco-place"));
    await waitFor(() => expect(tacoCart.result.current.items).toEqual([]));

    expect(tacoCart.result.current.items).toEqual([]);
  });
});
