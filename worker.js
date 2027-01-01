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

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // ─── 신규: 90년 인생 시나리오북 챕터별 생성 ───
    if (path === '/scenario/generate') {
      try {
        const { prompt, chapterId } = await request.json();
        if (!prompt || typeof prompt !== 'string' || prompt.length > 12000) {
          return new Response(JSON.stringify({ error: '잘못된 요청입니다.' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        const isPrologue = Number(chapterId) === 0;
        const maxTokens = isPrologue ? 1400 : 4096;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: env.SCENARIO_MODEL || 'claude-sonnet-4-5',
            max_tokens: maxTokens,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await response.json();
        const text = (data.content || []).map((c) => c.text || '').join('');
        return new Response(JSON.stringify({ ok: response.ok, chapterId, text, usage: data.usage || null }), {
          status: response.ok ? 200 : 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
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
