// Studienplaner: Kalender-Abo (ICS) abrufen, ohne dass der Schulserver CORS erlauben muss.
// Nur für angemeldete Personen (verify_jwt), nur https, nur Kalenderdaten, max. 5 MB.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const MAX = 5 * 1024 * 1024;

function fail(status: number, msg: string) {
  return new Response(msg, { status, headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return fail(405, "Nur GET");
  let target: URL;
  try {
    const raw = (new URL(req.url).searchParams.get("url") || "").trim().replace(/^webcals?:\/\//i, "https://");
    target = new URL(raw);
  } catch {
    return fail(400, "Ungültige Adresse");
  }
  if (target.protocol !== "https:") return fail(400, "Nur https-Adressen");
  if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[)/i.test(target.hostname)) return fail(400, "Adresse nicht erlaubt");
  let r: Response;
  try {
    r = await fetch(target, {
      headers: { "User-Agent": "Studienplaner-HF", Accept: "text/calendar, text/plain, */*" },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return fail(502, "Kalenderserver nicht erreichbar");
  }
  if (!r.ok) return fail(502, "Kalenderserver antwortet mit HTTP " + r.status);
  const len = Number(r.headers.get("content-length") || 0);
  if (len > MAX) return fail(413, "Kalender zu gross");
  const buf = new Uint8Array(await r.arrayBuffer());
  if (buf.byteLength > MAX) return fail(413, "Kalender zu gross");
  const text = new TextDecoder("utf-8").decode(buf);
  if (!/BEGIN:VCALENDAR/i.test(text.slice(0, 2000))) return fail(422, "Die Adresse liefert keinen Kalender");
  return new Response(text, {
    headers: { ...CORS, "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" },
  });
});
