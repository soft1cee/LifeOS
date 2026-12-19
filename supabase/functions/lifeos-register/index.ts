Deno.serve(async (req: Request) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
  const reply = (status: number, message: string) =>
    new Response(JSON.stringify({ message }), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, "Method not allowed");
  if (Number(req.headers.get("content-length") || 0) > 2048) return reply(413, "Request too large");
  let body: { username?: unknown; password?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 2048) return reply(413, "Request too large");
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") return reply(400, "Invalid request");
  } catch { return reply(400, "Invalid request"); }
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const bytes = new TextEncoder().encode(password).length;
  if (!/^[a-z][a-z0-9_]{2,31}$/.test(username) || password.length < 6 || bytes > 72)
    return reply(400, "Invalid username or password");
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return reply(503, "Registration unavailable");
  const adminHeaders = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  try {
    const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const limit = await fetch(url + "/rest/v1/rpc/lifeos_allow_registration", {
      method: "POST", headers: adminHeaders, body: JSON.stringify({ ip_hash: hash })
    });
    if (!limit.ok) return reply(503, "Registration unavailable");
    if (await limit.json() !== true) return reply(429, "Too many attempts. Try again in 10 minutes.");
    const response = await fetch(url + "/auth/v1/admin/users", {
      method: "POST", headers: adminHeaders,
      body: JSON.stringify({ email: username + "@accounts.lifeos.invalid", password, email_confirm: true })
    });
    if (!response.ok) {
      if (response.status === 422 || response.status === 409) return reply(409, "Username unavailable");
      return reply(503, "Registration unavailable");
    }
    return reply(201, "Account created");
  } catch { return reply(503, "Registration unavailable"); }
});
