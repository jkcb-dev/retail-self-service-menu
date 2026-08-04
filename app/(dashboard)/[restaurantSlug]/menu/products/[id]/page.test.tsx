import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import ProductFormPage from "@/app/(dashboard)/[restaurantSlug]/menu/products/[id]/page";

const pushMock = vi.fn();
const maybeSingleMock = vi.fn();
const eqProductMock = vi.fn();
const selectProductMock = vi.fn();
const eqCategoryMock = vi.fn();
const orderCategoryMock = vi.fn();
const selectCategoryMock = vi.fn();
const fromMock = vi.fn();

const mockRestaurant = {
  id: "rest-1",
  slug: "pizza-house",
  name: "Pizza House",
  country: "MX",
  currency: "MXN",
  timezone: "UTC",
  is_active: true,
  description: null,
  logo_url: null,
  cover_url: null,
};

vi.mock("next/navigation", () => ({
  useParams: vi.fn(),
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/components/dashboard/RestaurantMembershipProvider", () => ({
  useRestaurantMembership: () => ({ restaurant: mockRestaurant, role: "owner" }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ from: fromMock }),
}));

import { useParams } from "next/navigation";

const mockProduct = {
  id: "prod-1",
  name: "Margherita",
  description: "Classic pizza",
  price: 120,
  category_id: null,
  image_url: "https://example.com/pizza.jpg",
  restaurant_id: "rest-1",
  is_available: true,
  sort_order: 0,
};

beforeEach(() => {
  pushMock.mockClear();
  vi.mocked(useParams).mockReturnValue({ id: "new" });

  orderCategoryMock.mockResolvedValue({ data: [] });
  eqCategoryMock.mockReturnValue({ order: orderCategoryMock });
  selectCategoryMock.mockReturnValue({ eq: eqCategoryMock });

  maybeSingleMock.mockResolvedValue({ data: mockProduct });
  eqProductMock.mockReturnValue({ maybeSingle: maybeSingleMock });
  selectProductMock.mockReturnValue({ eq: eqProductMock });

  fromMock.mockImplementation((table: string) => {
    if (table === "menu_categories") {
      return { select: selectCategoryMock };
    }
    if (table === "products") {
      return { select: selectProductMock };
    }
    return { select: vi.fn() };
  });
});

describe("ProductFormPage", () => {
  it("renders empty form in new mode", async () => {
    render(<ProductFormPage />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /nuevo producto/i })).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/^nombre$/i)).toHaveValue("");
    expect(screen.getByLabelText(/^precio$/i)).toHaveValue(null);
  });

  it("pre-fills fields in edit mode", async () => {
    vi.mocked(useParams).mockReturnValue({ id: "prod-1" });
    render(<ProductFormPage />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /editar producto/i })).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/^nombre$/i)).toHaveValue("Margherita");
    expect(screen.getByLabelText(/^precio$/i)).toHaveValue(120);
    expect(screen.getByLabelText(/^descripción$/i)).toHaveValue("Classic pizza");
  });
});
