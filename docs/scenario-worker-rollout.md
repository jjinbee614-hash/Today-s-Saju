# saju-proxy scenario rollout

Only the new scenario route is changed; the existing Anthropic root proxy and Stripe handlers are unchanged. The scenario route uses the existing project's Supabase Auth user endpoint. No service-role key is needed. The free prologue requires a signed-in account; paid chapters stay unavailable through this endpoint until a server-side entitlement is implemented. Signed-out users still see the local calculation summary.

## Existing Worker configuration

Target only `saju-proxy` at `saju-proxy.jjinbee614.workers.dev`. Record its current deployed version and configuration before uploading. Inventory binding names and types, compatibility date/flags, domains/triggers and deployment settings. Never recreate the Worker or replace the existing configuration with a bare template. Preserve both existing secrets `ANTHROPIC_API_KEY` and `STRIPE_SECRET_KEY` without printing or rotating them. If present, retain the plaintext `SCENARIO_MODEL`; if absent, the application uses `claude-sonnet-4-5`. Preserve dashboard variables if using Wrangler.

Add this to a copy of the actual configuration using an unused numeric namespace in the Cloudflare account:

```toml
[[ratelimits]]
name = "SCENARIO_RATE_LIMITER"
namespace_id = "<unused numeric namespace ID>"

  [ratelimits.simple]
  limit = 3
  period = 60
```

The limit is approximately three calls per minute per verified account, per Cloudflare location. It is not a global quota or an Anthropic spending cap. Set any provider budget separately under the owner's cost policy. If the binding is absent or errors, the endpoint returns 503 and does not generate. See [Cloudflare Rate Limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

## Smoke tests

1. Confirm the intended version, the two secret names and the optional model binding through Cloudflare metadata; never reveal values of keys.
2. Preflight the live scenario URL with Origin `https://saju-today.com`, request method POST and request headers authorization, content-type. Expect HTTP 200 and the exact allowed origin.
3. Send a synthetic `chapterId: 0` request with a short prompt in an authenticated test account. Expect HTTP 200 and `ok: true`. Keep the token private. An unauthenticated request should return 401; a rejected rate limit should return 429. Do not use real birth data.
4. Verify the four Stripe paths without creating any production Stripe objects: use deliberately malformed JSON for route-presence checks, verifying the handler response rather than a public 404. Run business-flow checks with test Stripe or stubs only. The browser's unauthenticated view should still show the local summary and offer sign-in. The scenario page is preview-only and must not start checkout until server-side entitlement exists. In staging, verify signed-in generation, return to `/scenario/` after email/Google sign-in (including terms if required), and one generated prologue before updating the production frontend. Do not persist birth-form values just to restore the screen after sign-in.
5. If rollout verification fails, revert to the recorded known-good Worker version, and keep the compatible frontend state. Do not alter any key, existing route or billing setting during rollback.

## Privacy checks for the prologue
Verify local calculation makes no generation request; the provided prompt contains only derived chart, age ranges and explanation style, not raw birth inputs, start calendar years or free text. Signed-out visitors see only the calculated summary. Test A → sign out → B and a response arriving after changing the form or account. The page does not read or write the legacy scenario result cache; unrelated browser data is untouched. The display action discloses Anthropic processing without promising anonymity or retention terms.
