# Study Shelf AI backend (deployment guide)

The public Study Shelf site is static GitHub Pages. **Never put an OpenAI API key in this repository or in browser JavaScript.** This folder contains a server-side Cloudflare Worker starter; it is not deployed or connected to the live app yet.

## Before deployment

Because API usage can incur charges and this project is being managed by a minor, an adult/parent or guardian should review and manage any provider account, payment settings, and deployment credentials. Do not create a paid account or add billing just to test this scaffold.

## Architecture

1. Browser displays a clear notice and asks the student to choose when to send a question.
2. Cloudflare Turnstile helps prevent automated abuse.
3. The Worker accepts only the configured Study Shelf origin, checks request size and question length, verifies the Turnstile token, and calls the OpenAI Responses API.
4. The API key and Turnstile secret remain Worker secrets. The Worker does not log questions or answers and asks the API not to store the response.
5. The browser receives only the answer text. PDF contents are not included in this first version.

CORS is not authentication. Before public launch, configure a Cloudflare rate-limiting rule for the Worker route and set usage limits/alerts with the provider. Do not treat the origin check or Turnstile alone as a spending limit.

## Files

- `ai.js`: Worker request handler.
- `wrangler.toml`: deploy configuration template.

## Configuration

Set these Worker variables:

- `ALLOWED_ORIGIN`: `https://akhil0704ydv.github.io`
- `OPENAI_MODEL`: a model available to the adult-managed API project.

Set these as encrypted Worker secrets, never as plain variables:

- `OPENAI_API_KEY`
- `TURNSTILE_SECRET`

Create a Turnstile site/widget for the Study Shelf page and keep its site key public in the browser only when frontend integration is added. The secret key belongs only in the Worker.

## Deployment checklist

1. Have an adult review the provider terms, privacy implications, and possible usage costs.
2. Create and configure the Cloudflare Worker from this folder using the official Cloudflare dashboard or Wrangler.
3. Add the two secrets and the two variables above.
4. Configure a strict rate limit on the Worker route and a usage budget/alert where available.
5. Test invalid origin, missing token, oversized body, invalid token, and successful test question.
6. Only then connect the Study Shelf button. Show a clear notice that the question is sent to an external AI provider before the student submits it.

## Current status

- Backend starter: prepared in the repository.
- Backend deployment: not done.
- API credentials: not added.
- Frontend connection: not enabled.
- PDF upload/context: intentionally not implemented.
