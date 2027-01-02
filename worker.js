/**
 * saju-today.com Cloudflare Worker 완전 병합본 (worker-merged.js = worker.js)
 * - worker.js 원본의 기존 Stripe 결제 엔드포인트 4종 100% 보존
 *   (/stripe/create-payment-intent, /stripe/verify-payment, /stripe/create-subscription, /stripe/create-checkout)
 * - CORS 허용 도메인 제한 (saju-today.com / 로컬 개발)
 * - 신규 /scenario/generate 엔드포인트: 90년 인생 시나리오북 챕터별 생성 (모델/토큰 상한 강제)
 */
const ALLOWED_ORIGINS = [
  'https://saju-today.com',
  'https://www.saju-today.com',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
];

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : 'https://saju-today.com';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  };
}

// This is the public project key already used on /my; it grants no service-role access.
const SCENARIO_AUTH_URL = 'https://kuupemfzqkzinrauhpnd.supabase.co';
const SCENARIO_PUBLIC_KEY = 'sb_publishable_4KkeyDEpIaQywyNfD1Eksw_FHJ6zIIx';

function scenarioJson(status, body, corsHeaders, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra },
  });
}

async function scenarioUser(request) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.length > 4096 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/i.test(auth)) return null;
  const response = await fetch(SCENARIO_AUTH_URL + '/auth/v1/user', {
    headers: { apikey: SCENARIO_PUBLIC_KEY, Authorization: auth },
    signal: AbortSignal.timeout(5000),
  });
  if ([400, 401, 403].includes(response.status)) return null;
  if (!response.ok) throw new Error('Authentication service unavailable');
  const user = await response.json();
  return typeof user.id === 'string' && user.id && user.is_anonymous !== true ? user : null;
}

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // Scenario generation is available only for the free preview until
    // paid-chapter entitlements are verified on the server.
    if (path === '/scenario/generate') {
      const reply = (status, body, extra) => scenarioJson(status, body, corsHeaders, extra);
      if (!ALLOWED_ORIGINS.includes(request.headers.get('Origin'))) {
        return reply(403, { ok: false, error: 'origin_not_allowed' });
      }
      if (request.method !== 'POST') return reply(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST, OPTIONS' });

      try {
        // Bound accepted body bytes before parsing; clients cannot rely on Content-Length.
        const reader = request.body?.getReader();
        if (!reader) return reply(400, { ok: false, error: 'invalid_request' });
        const decoder = new TextDecoder('utf-8', { fatal: true });
        let raw = '';
        let bytes = 0;
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > 80000) {
              await reader.cancel();
              return reply(413, { ok: false, error: 'request_too_large' });
            }
            raw += decoder.decode(value, { stream: true });
          }
          raw += decoder.decode();
        } catch {
          return reply(400, { ok: false, error: 'invalid_request' });
        } finally {
          reader.releaseLock();
        }
        let input;
        try { input = JSON.parse(raw); } catch { return reply(400, { ok: false, error: 'invalid_request' }); }
        const { prompt, chapterId } = input || {};
        if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 12000 ||
            !Number.isInteger(chapterId) || chapterId < 0 || chapterId > 15) {
          return reply(400, { ok: false, error: 'invalid_request' });
        }
        if (chapterId !== 0) return reply(403, { ok: false, error: 'chapter_not_available' });

        const user = await scenarioUser(request);
        if (!user) return reply(401, { ok: false, error: 'login_required' });
        if (typeof env.SCENARIO_RATE_LIMITER?.limit !== 'function' || !env.ANTHROPIC_API_KEY) {
          return reply(503, { ok: false, error: 'generation_unavailable' });
        }
        const { success } = await env.SCENARIO_RATE_LIMITER.limit({ key: 'scenario-user:' + user.id });
        if (success !== true) return reply(429, { ok: false, error: 'rate_limited' }, { 'Retry-After': '60' });

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: env.SCENARIO_MODEL || 'claude-sonnet-4-5',
            max_tokens: 1400,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (!response.ok) return reply(502, { ok: false, error: 'generation_failed' });
        const data = await response.json();
        if (data.stop_reason === 'max_tokens') return reply(502, { ok: false, error: 'generation_incomplete' });
        if (data.stop_reason === 'refusal') return reply(502, { ok: false, error: 'generation_refused' });
        if (data.stop_reason !== 'end_turn' || !Array.isArray(data.content)) {
          return reply(502, { ok: false, error: 'generation_failed' });
        }
        const text = data.content.filter((c) => c?.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text).join('');
        if (!text.trim()) return reply(502, { ok: false, error: 'generation_failed' });
        return reply(200, { ok: true, chapterId, text, completion: 'end_turn', usage: data.usage || null });
      } catch {
        return reply(503, { ok: false, error: 'generation_unavailable' });
      }
    }

    // ─── 기존 호환: Anthropic API 프록시 (토큰 상한 방어 추가) ───
    if (path === '/' || path === '') {
      try {
        const body = await request.json();
        const safeBody = {
          model: body.model || env.SCENARIO_MODEL || 'claude-sonnet-4-5',
          max_tokens: Math.min(Number(body.max_tokens) || 2048, 4096),
          messages: body.messages,
        };
        if (body.system) safeBody.system = body.system;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify(safeBody),
        });
        const data = await response.json();
        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ─── Stripe 결제 인텐트 생성 ───
    if (path === '/stripe/create-payment-intent') {
      try {
        const { amount, currency, productName, userId } = await request.json();

        const params = new URLSearchParams();
        params.append('amount', Math.round(amount));
        params.append('currency', currency || 'krw');
        params.append('metadata[product_name]', productName || '');
        params.append('metadata[user_id]', userId || '');
        params.append('automatic_payment_methods[enabled]', 'true');

        const response = await fetch('https://api.stripe.com/v1/payment_intents', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const data = await response.json();
        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ─── Stripe 결제 확인 ───
    if (path === '/stripe/verify-payment') {
      try {
        const { paymentIntentId } = await request.json();

        const response = await fetch(
          'https://api.stripe.com/v1/payment_intents/' + paymentIntentId,
          {
            headers: {
              'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
            },
          }
        );

        const data = await response.json();
        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ─── Stripe 구독 생성 ───
    if (path === '/stripe/create-subscription') {
      try {
        const { email, priceId, userId, productName } = await request.json();

        const customerParams = new URLSearchParams();
        customerParams.append('email', email);
        customerParams.append('metadata[user_id]', userId);
        customerParams.append('metadata[product_name]', productName || '');

        const customerRes = await fetch('https://api.stripe.com/v1/customers', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: customerParams.toString(),
        });
        const customer = await customerRes.json();

        const sessionParams = new URLSearchParams();
        sessionParams.append('customer', customer.id);
        sessionParams.append('mode', 'subscription');
        sessionParams.append('line_items[0][price]', priceId);
        sessionParams.append('line_items[0][quantity]', '1');
        sessionParams.append('success_url', 'https://saju-today.com/my?stripe=success');
        sessionParams.append('cancel_url', 'https://saju-today.com/pricing?stripe=cancel');
        sessionParams.append('metadata[user_id]', userId);

        const sessionRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: sessionParams.toString(),
        });
        const session = await sessionRes.json();

        return new Response(JSON.stringify(session), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ─── Stripe Checkout 세션 생성 ───
    if (path === '/stripe/create-checkout') {
      try {
        const { amount, currency, productName, userId, userEmail, credits, isSubscription, successUrl, cancelUrl } = await request.json();

        const sessionParams = new URLSearchParams();
        sessionParams.append('mode', isSubscription ? 'subscription' : 'payment');
        sessionParams.append('currency', currency || 'krw');
        sessionParams.append('line_items[0][price_data][currency]', currency || 'krw');
        sessionParams.append('line_items[0][price_data][unit_amount]', Math.round(amount));
        sessionParams.append('line_items[0][price_data][product_data][name]', productName || '오늘의 사주 이용권');
        if (isSubscription) {
          sessionParams.append('line_items[0][price_data][recurring][interval]', 'month');
        }
        sessionParams.append('line_items[0][quantity]', '1');
        sessionParams.append('customer_email', userEmail || '');
        sessionParams.append('metadata[user_id]', userId || '');
        sessionParams.append('metadata[credits]', String(credits || 0));
        sessionParams.append('metadata[product_name]', productName || '');
        sessionParams.append('success_url', successUrl || 'https://saju-today.com/pricing?stripe=success&credits=' + credits);
        sessionParams.append('cancel_url', cancelUrl || 'https://saju-today.com/pricing');

        const sessionRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: sessionParams.toString(),
        });
        const session = await sessionRes.json();

        return new Response(JSON.stringify(session), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response('Not found', { status: 404, headers: corsHeaders });
  },
};
