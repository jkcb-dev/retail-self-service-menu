"use client";

import { useEffect, useState } from "react";

export type CartItem = {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  note?: string;
};

const storageKey = (slug: string) => `menu-platform:cart:${slug}`;

export function useCart(restaurantSlug: string) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey(restaurantSlug));
    setItems(raw ? JSON.parse(raw) : []);
    setHydrated(true);
  }, [restaurantSlug]);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(storageKey(restaurantSlug), JSON.stringify(items));
    }
  }, [items, restaurantSlug, hydrated]);

  function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clear() {
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return { items, addItem, updateQuantity, removeItem, clear, total };
}
