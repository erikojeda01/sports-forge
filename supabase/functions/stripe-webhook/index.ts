/**
 * stripe-webhook — Supabase Edge Function
 *
 * Handles Stripe webhook events to keep the `subscriptions` table in sync.
 *
 * Events handled:
 *   - checkout.session.completed         → Activate subscription
 *   - customer.subscription.updated      → Sync status (active, past_due, canceled)
 *   - customer.subscription.deleted      → Mark unsubscribed, revoke access
 *   - invoice.payment_succeeded          → Confirm renewal
 *   - invoice.payment_failed             → Flag account
 *
 * Environment variables:
 *   STRIPE_SECRET_KEY
 *   STRIPE_WEBHOOK_SECRET    — whsec_... from Stripe Dashboard
 *   SUPABASE_URL             (auto-provided)
 *   SUPABASE_SERVICE_ROLE_KEY (auto-provided)
 */

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

/* ─── Helpers ─── */

function mapStripeStatus(stripeStatus: string): string {
  const map: Record<string, string> = {
    active: 'active',
    trialing: 'active',       // treat trial as active for access
    past_due: 'past_due',
    canceled: 'canceled',
    unpaid: 'past_due',
    incomplete: 'none',
    incomplete_expired: 'none',
    paused: 'none',
  };
  return map[stripeStatus] ?? 'none';
}

function getPlanFromInterval(interval: string | null): string {
  if (!interval) return 'monthly';
  if (interval === 'week') return 'weekly';
  if (interval === 'month') return 'monthly';
  if (interval === 'year') return 'annual';
  return 'monthly';
}

function getCustomerId(customer: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  if (!customer) return null;
  if (typeof customer === 'string') return customer;
  return customer.id ?? null;
}

function getSubscriptionId(sub: string | Stripe.Subscription | null): string | null {
  if (!sub) return null;
  if (typeof sub === 'string') return sub;
  return sub.id ?? null;
}

/* ─── Main handler ─── */

Deno.serve(async (req) => {
  try {
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

    // ─── 1. Verify webhook signature ───
    const body = await req.text();
    const sig = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    if (!sig || !webhookSecret) {
      console.error('Missing signature or webhook secret');
      return new Response('Missing signature', { status: 400 });
    }

    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return new Response(`Webhook Error: ${err.message}`, { status: 400 });
    }

    // ─── 2. Initialize Supabase admin client ───
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // ─── 3. Handle events ───
    switch (event.type) {

      /* ═══════════════════════════════════════════════
         checkout.session.completed
         → User completed checkout, activate subscription
         ═══════════════════════════════════════════════ */
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.supabase_user_id ?? session.client_reference_id;
        const planKey = session.metadata?.plan_key;
        const customerId = getCustomerId(session.customer as any);
        const subscriptionId = getSubscriptionId(session.subscription as any);

        if (!userId) {
          console.error('No user ID in session metadata or client_reference_id');
          break;
        }

        if (session.mode === 'subscription' && subscriptionId) {
          // Retrieve full subscription details from Stripe
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          const item = subscription.items.data[0];
          const interval = item?.price?.recurring?.interval ?? null;
          const plan = planKey ?? getPlanFromInterval(interval);

          const { error } = await supabase.from('subscriptions').upsert({
            user_id: userId,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
            plan,
            status: mapStripeStatus(subscription.status),
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at: subscription.cancel_at
              ? new Date(subscription.cancel_at * 1000).toISOString()
              : null,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

          if (error) console.error('Failed to activate subscription:', error.message);
          else console.log(`✓ Subscription ${plan} activated for user ${userId}`);
        }
        break;
      }

      /* ═══════════════════════════════════════════════
         customer.subscription.updated
         → Plan change, trial end, status change
         ═══════════════════════════════════════════════ */
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = getCustomerId(subscription.customer as any);

        if (!customerId) { console.error('No customer ID on subscription update'); break; }

        const item = subscription.items.data[0];
        const interval = item?.price?.recurring?.interval ?? null;
        const planFromMetadata = subscription.metadata?.plan_key;
        const plan = planFromMetadata ?? getPlanFromInterval(interval);

        const { error } = await supabase.from('subscriptions').update({
          plan,
          status: mapStripeStatus(subscription.status),
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at: subscription.cancel_at
            ? new Date(subscription.cancel_at * 1000).toISOString()
            : null,
          updated_at: new Date().toISOString(),
        }).eq('stripe_customer_id', customerId);

        if (error) console.error('Failed to update subscription:', error.message);
        else console.log(`✓ Subscription updated for ${customerId}: ${plan} / ${subscription.status}`);
        break;
      }

      /* ═══════════════════════════════════════════════
         customer.subscription.deleted
         → Subscription canceled / expired → revoke access
         ═══════════════════════════════════════════════ */
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = getCustomerId(subscription.customer as any);

        if (!customerId) { console.error('No customer ID on subscription delete'); break; }

        const { error } = await supabase.from('subscriptions').update({
          status: 'canceled',
          cancel_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }).eq('stripe_customer_id', customerId);

        if (error) console.error('Failed to cancel subscription:', error.message);
        else console.log(`✓ Subscription canceled for ${customerId}`);
        break;
      }

      /* ═══════════════════════════════════════════════
         invoice.payment_succeeded
         → Renewal payment confirmed
         ═══════════════════════════════════════════════ */
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = getSubscriptionId(invoice.subscription as any);
        const customerId = getCustomerId(invoice.customer as any);

        if (!subscriptionId || !customerId) break;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);

        const { error } = await supabase.from('subscriptions').update({
          status: mapStripeStatus(subscription.status),
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        }).eq('stripe_customer_id', customerId);

        if (error) console.error('Failed to update on payment success:', error.message);
        else console.log(`✓ Payment succeeded for ${customerId}`);
        break;
      }

      /* ═══════════════════════════════════════════════
         invoice.payment_failed
         → Payment failed → flag account as past_due
         ═══════════════════════════════════════════════ */
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = getCustomerId(invoice.customer as any);

        if (!customerId) break;

        const { error } = await supabase.from('subscriptions').update({
          status: 'past_due',
          updated_at: new Date().toISOString(),
        }).eq('stripe_customer_id', customerId);

        if (error) console.error('Failed to flag payment failure:', error.message);
        else console.log(`⚠ Payment failed for ${customerId} — marked past_due`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Always return 200 quickly so Stripe doesn't retry
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    console.error('Webhook handler error:', err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
});
