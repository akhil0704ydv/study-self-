const MAX_QUESTION_CHARS = 1200;
const MAX_BODY_BYTES = 5000;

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

async function verifyHuman(token, secret, ip) {
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form
  });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true && result.hostname === "akhil0704ydv.github.io";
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
    if (!env.OPENAI_API_KEY || !env.OPENAI_MODEL || !env.TURNSTILE_SECRET) {
      return json({ error: "The AI service is not configured yet." }, 503, origin);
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
    const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
    if (!question || question.length > MAX_QUESTION_CHARS || !token) {
      return json({ error: "Enter a question and complete the verification." }, 400, origin);
    }

    const human = await verifyHuman(token, env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"));
    if (!human) return json({ error: "Verification failed. Please try again." }, 403, origin);

    let upstream;
    try {
      upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL,
          instructions: "You are the Study Shelf learning assistant. Help a school or college student learn safely. Explain concepts clearly, use age-appropriate language, and encourage understanding rather than simply giving unexplained answers. Do not request personal information. If a question is unsafe or inappropriate, respond briefly and redirect to safe learning.",
          input: question,
          max_output_tokens: 600,
          store: false
        })
      });
    } catch {
      return json({ error: "The AI service could not be reached. Please try again." }, 502, origin);
    }

    if (!upstream.ok) {
      return json({ error: "The AI service returned an error. Please try again later." }, 502, origin);
    }

    let result;
    try {
      result = await upstream.json();
    } catch {
      return json({ error: "The AI service returned an unreadable response." }, 502, origin);
    }

    const answer = (result.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text" && typeof item.text === "string")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!answer) return json({ error: "No answer was returned. Please try again." }, 502, origin);
    return json({ answer }, 200, origin);
  }
};
