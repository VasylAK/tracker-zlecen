// Codzienny „ping” bazy, wywoływany przez Vercel Cron (vercel.json).
// Darmowy plan Supabase wstrzymuje projekt po ok. 7 dniach bez ruchu,
// a jedno małe zapytanie dziennie wystarcza, żeby to nie nastąpiło.
//
// Używamy klucza publishable (bez klucza secret): RLS zwróci 0 wierszy,
// ale zapytanie i tak trafia do Postgresa, a o to nam chodzi.
// Wywołać trasę może tylko Vercel Cron, bo wysyła nagłówek
// Authorization: Bearer <CRON_SECRET>.
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );

  const { error } = await supabase.from("opportunity_stages").select("id").limit(1);

  if (error) {
    // Trafi do logów Vercela, a Cron oznaczy wywołanie jako nieudane.
    console.error("keepalive: błąd zapytania do Supabase", error.message);
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, at: new Date().toISOString() });
}
