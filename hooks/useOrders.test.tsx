import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useOrders } from "./useOrders";

type Handler = (payload: unknown) => void;

const handlers: Record<string, Handler> = {};
const removeChannelMock = vi.fn();
const subscribeMock = vi.fn();

function makeChannel() {
  const channel = {
    on: vi.fn((_event: string, filter: { event: string; table: string }, cb: Handler) => {
      handlers[`${filter.table}:${filter.event}`] = cb;
      return channel;
    }),
    subscribe: vi.fn(() => {
      subscribeMock();
      return channel;
    }),
  };
  return channel;
}

const initialOrder = {
  id: "order-1",
  restaurant_id: "rest-1",
  customer_name: "Jane Doe",
  status: "pending",
  total: 240,
  created_at: "2026-01-01T00:00:00.000Z",
  order_items: [{ id: "item-1", order_id: "order-1", product_name: "Margherita", quantity: 2 }],
};

const eqMock = vi.fn();
const notMock = vi.fn();
const orderMock = vi.fn();
const selectMock = vi.fn();
const fromMock = vi.fn();

const setAuthMock = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: { access_token: "test-token" } },
      }),
    },
    realtime: { setAuth: setAuthMock },
    from: fromMock,
    channel: vi.fn(() => makeChannel()),
    removeChannel: removeChannelMock,
  }),
}));

beforeEach(() => {
  Object.keys(handlers).forEach((k) => delete handlers[k]);
  removeChannelMock.mockClear();
  subscribeMock.mockClear();
  setAuthMock.mockClear();

  orderMock.mockResolvedValue({ data: [initialOrder] });
  notMock.mockReturnValue({ order: orderMock });
  eqMock.mockReturnValue({ not: notMock });
  selectMock.mockReturnValue({ eq: eqMock });
  fromMock.mockReturnValue({ select: selectMock });
});

describe("useOrders", () => {
  it("propagates the session to the realtime client before subscribing (avoids the anon-role race)", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    expect(setAuthMock).toHaveBeenCalledWith("test-token");
    expect(subscribeMock).toHaveBeenCalled();
  });

  it("loads active orders only, excluding delivered and cancelled", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));

    await waitFor(() => expect(result.current).toHaveLength(1));
    expect(notMock).toHaveBeenCalledWith("status", "in", '("delivered","cancelled")');
    expect(result.current[0].customer_name).toBe("Jane Doe");
    expect(fromMock).toHaveBeenCalledWith("orders");
  });

  it("appends a new order on an INSERT realtime event", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    act(() => {
      handlers["orders:INSERT"]({
        new: {
          id: "order-2",
          restaurant_id: "rest-1",
          customer_name: "John Doe",
          status: "pending",
          total: 100,
          created_at: "2026-01-01T00:05:00.000Z",
        },
      });
    });

    await waitFor(() => expect(result.current).toHaveLength(2));
    expect(result.current.find((o) => o.id === "order-2")?.customer_name).toBe("John Doe");
  });

  it("ignores INSERT events for terminal-status orders", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    act(() => {
      handlers["orders:INSERT"]({
        new: {
          id: "order-delivered",
          restaurant_id: "rest-1",
          customer_name: "Old Order",
          status: "delivered",
          total: 50,
          created_at: "2026-01-01T00:05:00.000Z",
        },
      });
    });

    await waitFor(() => expect(result.current).toHaveLength(1));
  });

  it("merges an UPDATE realtime event into the matching order", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    act(() => {
      handlers["orders:UPDATE"]({
        new: { ...initialOrder, status: "confirmed" },
      });
    });

    await waitFor(() =>
      expect(result.current.find((o) => o.id === "order-1")?.status).toBe("confirmed")
    );
  });

  it("removes an order when it transitions to a terminal status", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    act(() => {
      handlers["orders:UPDATE"]({
        new: { ...initialOrder, status: "delivered" },
      });
    });

    await waitFor(() => expect(result.current).toHaveLength(0));
  });

  it("appends an order_items INSERT event to the matching order", async () => {
    const { result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    act(() => {
      handlers["order_items:INSERT"]({
        new: { id: "item-2", order_id: "order-1", product_name: "Pepperoni", quantity: 1 },
      });
    });

    await waitFor(() =>
      expect(result.current.find((o) => o.id === "order-1")?.order_items).toHaveLength(2)
    );
  });

  it("removes the realtime channel on unmount", async () => {
    const { unmount, result } = renderHook(() => useOrders("rest-1"));
    await waitFor(() => expect(result.current).toHaveLength(1));

    unmount();

    expect(removeChannelMock).toHaveBeenCalledTimes(1);
  });
});
