import { isCrossOrigin, reply } from "@/lib/http";
import { clearSession } from "@/lib/session";

export async function POST(request: Request) {
  if (isCrossOrigin(request)) return reply({ error: "forbidden" }, 403);
  await clearSession();
  return reply({ ok: true });
}
