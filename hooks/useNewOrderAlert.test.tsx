import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";

const handlers: Record<string, (payload: unknown) => void> = {};

function makeChannel() {
  const channel = {
    on: vi.fn((_e: string, filter: { event: string; table: string }, cb: (p: unknown) => void) => {
      handlers[`${filter.table}:${filter.event}`] = cb;
      return channel;
    }),
    subscribe: vi.fn(() => channel),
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
  order_items: [],
};

const orderMock = vi.fn();
const notMock = vi.fn();
const eqMock = vi.fn();
const selectMock = vi.fn();
const fromMock = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: { access_token: "test-token" } },
      }),
    },
    realtime: { setAuth: vi.fn() },
    from: fromMock,
    channel: vi.fn(() => makeChannel()),
    removeChannel: vi.fn(),
  }),
}));

const toastMessage = vi.fn();
vi.mock("sonner", () => ({
  toast: { message: (...args: unknown[]) => toastMessage(...args) },
}));

beforeEach(() => {
  Object.keys(handlers).forEach((k) => delete handlers[k]);
  toastMessage.mockClear();
  orderMock.mockResolvedValue({ data: [initialOrder] });
  notMock.mockReturnValue({ order: orderMock });
  eqMock.mockReturnValue({ not: notMock });
  selectMock.mockReturnValue({ eq: eqMock });
  fromMock.mockReturnValue({ select: selectMock });
  localStorage.clear();
});

describe("useNewOrderAlert", () => {
  it("does not toast on initial load, but toasts on a later INSERT", async () => {
    const { useNewOrderAlert } = await import("./useNewOrderAlert");
    const { result } = renderHook(() => useNewOrderAlert("rest-1"));

    await waitFor(() => expect(result.current.orders).toHaveLength(1));
    expect(toastMessage).not.toHaveBeenCalled();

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

    await waitFor(() => expect(result.current.orders).toHaveLength(2));
    expect(toastMessage).toHaveBeenCalledWith("Nuevo pedido de John Doe");
  });
});
