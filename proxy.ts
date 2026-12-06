// Next.js 16: dawny middleware.ts nazywa się teraz proxy.ts.
// Działa przed każdą stroną (poza plikami statycznymi) i wpuszcza tylko zalogowanego.
// Wyjątek: /api/keepalive (ping z Vercel Cron), chroniony własnym sekretem CRON_SECRET.
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/keepalive|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
