const MODEL = "@cf/zai-org/glm-4.7-flash";
const MAX_QUESTION_CHARS = 1200;
const MAX_BODY_BYTES = 5000;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;

// Best-effort per-isolate throttling. Cloudflare's free daily AI allocation
// is the hard no-charge usage ceiling on the Workers Free plan.
const recentRequests = new Map();

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (recentRequests.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    recentRequests.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentRequests.set(ip, recent);
  if (recentRequests.size > 500) {
    for (const [key, times] of recentRequests) {
      if (!times.length || now - times[times.length - 1] >= WINDOW_MS) recentRequests.delete(key);
    }
  }
  return false;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://akhil0704ydv.github.io";

    if (origin !== allowedOrigin) {
      return new Response("Origin not allowed", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405, origin);
    }
    if (!env.AI) {
      return json({ error: "The free AI service is not configured yet." }, 503, origin);
    }

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_BODY_BYTES) return json({ error: "Request is too large." }, 413, origin);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) return json({ error: "Request is too large." }, 413, origin);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Please send valid JSON." }, 400, origin);
    }

    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question || question.length > MAX_QUESTION_CHARS) {
      return json({ error: "Enter a question of up to 1,200 characters." }, 400, origin);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (isRateLimited(ip)) {
      return json({ error: "Too many questions in a short time. Please wait a minute and try again." }, 429, origin);
    }

    let result;
    try {
      result = await env.AI.run(MODEL, {
        messages: [
          {
            role: "system",
            content: "You are the Study Shelf learning assistant. Help a school or college student learn safely. Explain concepts clearly, use age-appropriate language, and encourage understanding. Do not request personal information. If a question is unsafe or inappropriate, respond briefly and redirect to safe learning."
          },
          { role: "user", content: question }
        ],
        max_tokens: 600
      });
    } catch {
      return json({ error: "The free AI service is temporarily unavailable or its daily free allowance may be used up. Please try again later." }, 503, origin);
    }

    const answer = typeof result?.response === "string"
      ? result.response.trim()
      : typeof result?.output_text === "string"
        ? result.output_text.trim()
        : "";

    if (!answer) return json({ error: "No answer was returned. Please try again." }, 502, origin);
    return json({ answer }, 200, origin);
  }
};
