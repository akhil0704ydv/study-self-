# Study Shelf AI — free Cloudflare setup

This Worker uses Cloudflare Workers AI, not OpenAI. It does not need an OpenAI API key, a paid AI subscription, or a Turnstile secret.

## Free-plan expectations

- Cloudflare Workers AI is available on the Workers Free plan.
- Cloudflare currently documents a shared allowance of 10,000 Neurons per day at no charge.
- When the free allowance is exhausted on the Workers Free plan, further AI requests fail until the allowance resets; do not upgrade to a paid plan.
- The selected model is `@cf/zai-org/glm-4.7-flash`, which Cloudflare lists as available on the Free plan.
- Free Workers also have request and CPU limits. Availability and limits can change, so check Cloudflare's current pricing page before deployment.

Official references:
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/
- https://developers.cloudflare.com/workers/platform/pricing/

## What this Worker does

1. Accepts only requests whose browser Origin matches the Study Shelf website.
2. Accepts POST JSON with one question, limited to 1,200 characters.
3. Applies a small best-effort per-instance request throttle.
4. Calls Cloudflare Workers AI using its native `AI` binding.
5. Does not log prompts, send PDF contents, or require API keys.
6. Returns only the generated answer to the browser.

Important: CORS and the in-memory throttle are not strong authentication or a global rate limit. The Cloudflare Free AI daily allocation is the no-charge usage ceiling. Do not change the account to a paid plan to get more usage.

## Deploy from the Cloudflare dashboard

An adult/parent or guardian should help review the account setup and service terms.

1. Sign in to https://dash.cloudflare.com/
2. Open **Workers & Pages** and create a Worker named `study-shelf-ai`.
3. Choose the option to edit/deploy code, then paste the contents of `ai.js`.
4. In the Worker settings, open **Bindings** and add a **Workers AI** binding:
   - Variable name: `AI`
5. Add this environment variable:
   - Name: `ALLOWED_ORIGIN`
   - Value: `https://akhil0704ydv.github.io`
6. Deploy and test the Worker. No API token or secret needs to be created for the native AI binding.

Alternatively, use Wrangler from this folder:
```bash
npx wrangler deploy
```
The included `wrangler.toml` declares the AI binding and allowed website origin.

## Testing and frontend connection

The public Study Shelf assistant is intentionally not connected yet. After deployment, copy the Worker URL and configure it in the frontend. Before enabling the Ask button, add a clear notice that a submitted question is sent to Cloudflare's AI service. Ask only when the student explicitly presses the button. Do not include PDFs or personal information in this first version.

Test:
- OPTIONS preflight from the Study Shelf origin.
- POST with a valid short question.
- Missing/oversized question.
- Request from a different Origin.
- Throttling and free-allocation exhaustion behavior.

## Current status

- Worker code: prepared for Cloudflare Workers AI.
- OpenAI key: not required.
- Turnstile: not required in this first free version.
- Cloudflare deployment: not done.
- Frontend connection: not enabled.
- PDF context: not sent.
