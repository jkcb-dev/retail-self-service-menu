// Supabase Edge Function: rate-limit by client IP, then create order.
// Deploy: supabase functions deploy create-order --no-verify-jwt
// (public endpoint; auth is not required for anonymous ordering)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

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
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const forwarded = req.headers.get("x-forwarded-for") ?? "unknown";
    const ip = forwarded.split(",")[0]?.trim() || "unknown";
    const ipHash = await sha256Hex(ip);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: allowed, error: rateError } = await supabase.rpc(
      "check_order_rate_limit",
      { p_ip_hash: ipHash }
    );

    if (rateError) {
      return new Response(JSON.stringify({ error: rateError.message, code: rateError.code }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!allowed) {
      return new Response(
        JSON.stringify({
          error: "Estás enviando pedidos muy rápido. Espera un momento e intenta de nuevo.",
          code: "429",
        }),
        {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data, error } = await supabase.rpc("create_order_with_items", {
      p_restaurant_id,
      p_customer_name,
      p_customer_note: p_customer_note ?? "",
      p_table_ref: p_table_ref ?? "",
      p_items,
    });

    if (error) {
      return new Response(JSON.stringify({ error: error.message, code: error.code }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unexpected error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
