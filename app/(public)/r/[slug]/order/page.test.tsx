import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrderPage from "@/app/(public)/r/[slug]/order/page";

const clearMock = vi.fn();

vi.mock("next/navigation", () => ({
  useParams: () => ({ slug: "pizza-house" }),
}));

vi.mock("@/hooks/useCart", () => ({
  useCart: () => ({
    items: [
      { productId: "prod-1", name: "Margherita", unitPrice: 120, quantity: 2 },
    ],
    total: 240,
    clear: clearMock,
    updateQuantity: vi.fn(),
    removeItem: vi.fn(),
  }),
}));

const maybeSingleMock = vi.fn();
const eqActiveMock = vi.fn();
const eqSlugMock = vi.fn();
const selectMock = vi.fn();
const fromMock = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ from: fromMock }),
}));

const mockRestaurant = {
  id: "rest-1",
  slug: "pizza-house",
  name: "Pizza House",
  currency: "MXN",
  is_active: true,
};

beforeEach(() => {
  clearMock.mockClear();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test-anon-key");

  maybeSingleMock.mockResolvedValue({ data: mockRestaurant });
  eqActiveMock.mockReturnValue({ maybeSingle: maybeSingleMock });
  eqSlugMock.mockReturnValue({ eq: eqActiveMock });
  selectMock.mockReturnValue({ eq: eqSlugMock });
  fromMock.mockReturnValue({ select: selectMock });

  global.fetch = vi.fn();
});

describe("OrderPage", () => {
  it("submits order successfully, clears cart, and shows confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ id: "order-abc-123" }),
    } as Response);

    render(<OrderPage />);

    await waitFor(() => {
      expect(screen.getByLabelText(/tu nombre/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/tu nombre/i), "Jane Doe");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

    await waitFor(() => {
      expect(screen.getByText(/pedido enviado/i)).toBeInTheDocument();
    });

    expect(clearMock).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/create-order",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("shows mapped error when submission fails", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ code: "P0001", error: "Product xyz is not available" }),
    } as Response);

    render(<OrderPage />);

    await waitFor(() => {
      expect(screen.getByLabelText(/tu nombre/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/tu nombre/i), "Jane Doe");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

    await waitFor(() => {
      expect(screen.getByText(/product xyz is not available/i)).toBeInTheDocument();
    });

    expect(clearMock).not.toHaveBeenCalled();
  });

  it("keeps submit disabled until terms are accepted", async () => {
    render(<OrderPage />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /enviar pedido/i })).toBeDisabled();
    });
  });
});
