-- =========================================================
-- 002_orders_flow.sql
-- Menu Platform — pedido atómico + máquina de estados de orders
-- =========================================================

-- ---------- RPC atómico: crear orden + items, precio derivado del servidor ----------
create or replace function public.create_order_with_items(
  p_restaurant_id uuid,
  p_customer_name text,
  p_customer_note text,
  p_table_ref text,
  p_items jsonb  -- [{ "product_id": "uuid", "quantity": int, "note": "text opcional" }, ...]
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order    public.orders;
  v_item     jsonb;
  v_product  public.products;
  v_qty      int;
  v_total    numeric(10,2) := 0;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  insert into public.orders (restaurant_id, customer_name, customer_note, table_ref, status, total)
  values (p_restaurant_id, p_customer_name, p_customer_note, p_table_ref, 'pending', 0)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity for item %', v_item;
    end if;

    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid
        and restaurant_id = p_restaurant_id
        and is_available = true;

    if v_product.id is null then
      raise exception 'Product % is not available', v_item->>'product_id';
    end if;

    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity, note)
    values (v_order.id, v_product.id, v_product.name, v_product.price, v_qty, v_item->>'note');

    v_total := v_total + (v_product.price * v_qty);
  end loop;

  update public.orders set total = v_total where id = v_order.id;
  select * into v_order from public.orders where id = v_order.id;

  return v_order;
end;
$$;

grant execute on function public.create_order_with_items(uuid, text, text, text, jsonb) to anon, authenticated;

-- ---------- Cerrar el camino de inserción directa: todo pedido pasa por el RPC ----------
drop policy if exists orders_insert_anyone on public.orders;
drop policy if exists order_items_insert_anyone on public.order_items;
revoke insert on public.orders from anon;
revoke insert on public.order_items from anon;
-- authenticated conserva insert (Fase 1) por si el staff necesita crear una orden manual desde el dashboard más adelante;
-- el flujo del cliente anónimo depende exclusivamente del RPC de arriba.

-- ---------- Máquina de estados: solo transiciones válidas ----------
create or replace function public.enforce_order_status_transition()
returns trigger language plpgsql as $$
declare
  v_allowed boolean;
begin
  if old.status = new.status then
    return new; -- permite updates a otros campos sin tocar status
  end if;

  v_allowed := case old.status
    when 'pending'   then new.status in ('confirmed', 'cancelled')
    when 'confirmed' then new.status in ('preparing', 'cancelled')
    when 'preparing' then new.status in ('ready', 'cancelled')
    when 'ready'     then new.status in ('delivered', 'cancelled')
    else false -- 'delivered' y 'cancelled' son terminales
  end;

  if not v_allowed then
    raise exception 'Invalid order status transition: % -> %', old.status, new.status;
  end if;

  return new;
end;
$$;

create trigger trg_enforce_order_status_transition
  before update of status on public.orders
  for each row execute function public.enforce_order_status_transition();
