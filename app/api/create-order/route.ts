import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { Database, Json } from "@/lib/types/database";

export const runtime = "nodejs";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase service configuration");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      p_restaurant_id,
      p_customer_name,
      p_customer_note,
      p_table_ref,
      p_items,
    } = body ?? {};

    if (!p_restaurant_id || !p_customer_name || !Array.isArray(p_items)) {
      return NextResponse.json({ error: "Invalid payload", code: "400" }, { status: 400 });
    }

    const ipHash = createHash("sha256").update(clientIp(req)).digest("hex");
    const supabase = getServiceClient();

    const { data: allowed, error: rateError } = await supabase.rpc(
      "check_order_rate_limit",
      { p_ip_hash: ipHash }
    );

    if (rateError) {
      // If migration 004 is not applied yet, fail closed with a clear signal
      return NextResponse.json(
        { error: rateError.message, code: rateError.code ?? "500" },
        { status: 500 }
      );
    }

    if (!allowed) {
      return NextResponse.json(
        {
          error: "Estás enviando pedidos muy rápido. Espera un momento e intenta de nuevo.",
          code: "429",
        },
        { status: 429 }
      );
    }

    const { data, error } = await supabase.rpc("create_order_with_items", {
      p_restaurant_id,
      p_customer_name,
      p_customer_note: p_customer_note ?? "",
      p_table_ref: p_table_ref ?? "",
      p_items: p_items as Json,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message, code: error.code ?? "400" },
        { status: 400 }
      );
    }

    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unexpected error";
    return NextResponse.json({ error: message, code: "500" }, { status: 500 });
  }
}
