import { createBrowserClient } from "@supabase/ssr";
// TODO: agregar `import type { Database } from "@/lib/types/database"` y tipar
// createBrowserClient<Database>(...) una vez que `supabase gen types` genere ese archivo
// (bloqueado hasta que exista el proyecto Supabase).

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
