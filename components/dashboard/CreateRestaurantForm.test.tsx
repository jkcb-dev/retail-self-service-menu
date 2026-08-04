import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateRestaurantForm } from "./CreateRestaurantForm";

const pushMock = vi.fn();
const rpcMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    rpc: rpcMock,
  }),
}));

beforeEach(() => {
  pushMock.mockClear();
  rpcMock.mockResolvedValue({ data: { slug: "pizza-house" }, error: null });
});

describe("CreateRestaurantForm", () => {
  it("auto-generates slug from name via slugify", async () => {
    const user = userEvent.setup();
    render(<CreateRestaurantForm />);

    await user.type(screen.getByLabelText(/nombre del restaurante/i), "Pizza House");

    expect(screen.getByLabelText(/slug/i)).toHaveValue("pizza-house");
  });

  it("does not overwrite slug after manual edit", async () => {
    const user = userEvent.setup();
    render(<CreateRestaurantForm />);

    const slugInput = screen.getByLabelText(/slug/i);
    await user.clear(slugInput);
    await user.type(slugInput, "custom-slug");
    await user.type(screen.getByLabelText(/nombre del restaurante/i), "New Name");

    expect(slugInput).toHaveValue("custom-slug");
  });

  it("updates country selection", async () => {
    const user = userEvent.setup();
    render(<CreateRestaurantForm />);

    await user.click(screen.getByLabelText(/país/i));
    await user.click(screen.getByRole("option", { name: /estados unidos/i }));

    await user.type(screen.getByLabelText(/nombre del restaurante/i), "Test Rest");
    await user.click(screen.getByRole("button", { name: /crear restaurante/i }));

    expect(rpcMock).toHaveBeenCalledWith(
      "create_restaurant_with_owner",
      expect.objectContaining({
        p_country: "US",
        p_currency: "USD",
      })
    );
  });
});
