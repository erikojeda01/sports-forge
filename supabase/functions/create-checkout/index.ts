/**
 * create-checkout — Supabase Edge Function
 *
 * Creates a Stripe Checkout Session for subscription plans.
 * Requires a valid JWT (authenticated user).
 *
 * POST body: { priceId: string }
 * Returns:   { url: string }
 *
 * Environment variables (set in Supabase Dashboard → Edge Functions → Secrets):
 *   STRIPE_SECRET_KEY
 *   SITE_URL               — e.g. https://silentedge.app
 *   SUPABASE_URL           (auto-provided)
 *   SUPABASE_SERVICE_ROLE_KEY (auto-provided)
 */

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

/* ─── CORS headers for browser requests ─── */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/* ─── Valid Price IDs (loaded from environment) ─── */

const PRICE_WEEKLY  = Deno.env.get('STRIPE_PRICE_WEEKLY')  || '';
const PRICE_MONTHLY = Deno.env.get('STRIPE_PRICE_MONTHLY') || '';
const PRICE_ANNUAL  = Deno.env.get('STRIPE_PRICE_ANNUAL')  || '';

const VALID_PRICE_IDS = new Set(
  [PRICE_WEEKLY, PRICE_MONTHLY, PRICE_ANNUAL].filter(Boolean),
);

const PRICE_TO_PLAN: Record<string, string> = {
  ...(PRICE_WEEKLY  && { [PRICE_WEEKLY]:  'weekly' }),
  ...(PRICE_MONTHLY && { [PRICE_MONTHLY]: 'monthly' }),
  ...(PRICE_ANNUAL  && { [PRICE_ANNUAL]:  'annual' }),
};

/* ─── Helper: JSON response ─── */

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/* ─── Main handler ─── */

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('create-checkout invoked');

    // ─── 0. Verify secrets exist ───
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      console.error('STRIPE_SECRET_KEY is not set!');
      return jsonResponse({ error: 'Server configuration error' }, 500);
    }
    console.log('STRIPE_SECRET_KEY present ✓');

    // ─── 1. Authenticate user via JWT ───
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing authorization header' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return jsonResponse({ error: 'Invalid or expired token' }, 401);
    }

    // ─── 2. Parse & validate request body ───
    const { priceId } = await req.json();

    if (!priceId || typeof priceId !== 'string') {
      return jsonResponse({ error: 'Missing or invalid priceId' }, 400);
    }

    if (!VALID_PRICE_IDS.has(priceId)) {
      return jsonResponse({ error: 'Invalid price ID' }, 400);
    }

    const planKey = PRICE_TO_PLAN[priceId] ?? 'monthly';

    // ─── 3. Initialize Stripe ───
    console.log('Initializing Stripe...');
    const stripe = new Stripe(stripeKey);

    // ─── 4. Find or create Stripe customer ───
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Check if user already has a subscription row with a Stripe customer
    const { data: subRow } = await supabaseAdmin
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .maybeSingle();   // ← maybeSingle returns null instead of erroring when no row

    let customerId = (subRow as any)?.stripe_customer_id;

    // Verify the stored customer still exists in Stripe (might be from test/sandbox)
    if (customerId) {
      try {
        await stripe.customers.retrieve(customerId);
        console.log('Existing Stripe customer verified:', customerId);
      } catch {
        console.log('Stored customer not found in Stripe, creating new one...');
        customerId = null; // Force creation of a new customer
      }
    }

    if (!customerId) {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
      console.log('New Stripe customer created:', customerId);

      // Upsert so it works whether the row exists or not
      const { error: upsertErr } = await supabaseAdmin
        .from('subscriptions')
        .upsert({
          user_id: user.id,
          stripe_customer_id: customerId,
          status: 'none',
          plan: 'free',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (upsertErr) {
        console.error('Failed to save customer ID:', upsertErr.message);
      }
    }

    // ─── 5. Create Checkout Session ───
    console.log(`Creating checkout for user ${user.id}, plan ${planKey}, price ${priceId}, customer ${customerId}`);
    const siteUrl = Deno.env.get('SITE_URL') ?? 'http://localhost:5173';

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteUrl}/welcome?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/pricing`,
      client_reference_id: user.id,
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      automatic_tax: { enabled: true },
      customer_update: { address: 'auto' },
      subscription_data: {
        metadata: {
          supabase_user_id: user.id,
          plan_key: planKey,
        },
      },
      metadata: {
        supabase_user_id: user.id,
        plan_key: planKey,
      },
    });

    return jsonResponse({ url: session.url });

  } catch (err: any) {
    console.error('Checkout error:', err?.message, err?.stack ?? err);
    return jsonResponse({ error: err.message ?? 'Internal server error' }, 500);
  }
});
