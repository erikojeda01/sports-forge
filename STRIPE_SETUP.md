# Stripe Integration Setup Guide — Silent Edge

Follow these steps in order to get payments working.

---

## Step 1: Create Stripe Account & Products

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Make sure you're in **Test mode** first (toggle at the top)
3. Go to **Products** → **Add product**

Create these 4 products:

### Weekly Plan
- **Name:** Silent Edge Weekly
- **Price:** $24.99 / week (recurring)
- Copy the Price ID (starts with `price_`)

### Monthly Plan
- **Name:** Silent Edge Monthly
- **Price:** $49.99 / month (recurring)
- Copy the Price ID

### Annual Plan
- **Name:** Silent Edge Annual
- **Price:** $349.99 / year (recurring)
- Copy the Price ID

### Lifetime Plan
- **Name:** Silent Edge Lifetime
- **Price:** $1,199.00 (one-time payment, NOT recurring)
- Copy the Price ID

---

## Step 2: Set Frontend Environment Variables

Create a `.env` file in your project root (or update existing):

```
VITE_STRIPE_PRICE_WEEKLY=price_xxxxxxxxxx
VITE_STRIPE_PRICE_MONTHLY=price_xxxxxxxxxx
VITE_STRIPE_PRICE_YEARLY=price_xxxxxxxxxx
VITE_STRIPE_PRICE_LIFETIME=price_xxxxxxxxxx
```

Replace with the actual Price IDs from Step 1.

---

## Step 3: Set Supabase Edge Function Secrets

In [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Edge Functions** → **Secrets**, add:

| Secret Name | Value | Where to find it |
|---|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_...` | Stripe Dashboard → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Created in Step 5 below |
| `SITE_URL` | `https://your-domain.com` | Your deployed frontend URL (use `http://localhost:5173` for testing) |

---

## Step 4: Deploy Edge Functions

From your project root, deploy all 3 new functions:

```bash
supabase functions deploy create-checkout --no-verify-jwt
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy create-portal --no-verify-jwt
```

Note: We pass `--no-verify-jwt` because:
- `create-checkout` and `create-portal` verify JWT manually inside the function
- `stripe-webhook` receives calls from Stripe (no JWT, uses webhook signature instead)

---

## Step 5: Set Up Stripe Webhook

1. Go to Stripe Dashboard → **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Set the endpoint URL to:
   ```
   https://YOUR_SUPABASE_PROJECT_REF.supabase.co/functions/v1/stripe-webhook
   ```
   (Replace `YOUR_SUPABASE_PROJECT_REF` with your actual project ref, e.g. `jgbinlqstvlzjcdqkmvm`)
4. Select these events:
   - `checkout.session.completed`
   - `invoice.payment_succeeded`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Click **Add endpoint**
6. Click **Reveal** on the Signing secret → copy the `whsec_...` value
7. Go back to Supabase Dashboard → Edge Functions → Secrets and add it as `STRIPE_WEBHOOK_SECRET`

---

## Step 6: Configure Stripe Customer Portal

1. Go to Stripe Dashboard → **Settings** → **Billing** → **Customer portal**
2. Enable the features you want:
   - Allow customers to update payment methods ✓
   - Allow customers to cancel subscriptions ✓
   - Allow customers to switch plans ✓ (optional)
3. Save

---

## Step 7: Test the Flow

1. Start your dev server: `npm run dev`
2. Go to the landing page
3. Click "Start Free Trial" on any plan
4. You'll be redirected to sign up/log in if needed
5. Then redirected to Stripe Checkout
6. Use test card: `4242 4242 4242 4242` (any future expiry, any CVC)
7. After success, you'll be redirected to `/dashboard?checkout=success`
8. Check Supabase → `subscriptions` table → your row should be updated

---

## Going Live

When you're ready for real payments:

1. Switch Stripe to **Live mode**
2. Create the same 4 products in live mode
3. Update your `.env` with live Price IDs
4. Update Supabase secrets with live `STRIPE_SECRET_KEY`
5. Create a new webhook endpoint in live mode → update `STRIPE_WEBHOOK_SECRET`
6. Update `SITE_URL` to your production domain
7. Redeploy edge functions

---

## Architecture Overview

```
User clicks "Start Free Trial"
  → useCheckout hook calls create-checkout edge function
  → Edge function creates Stripe Checkout Session
  → User redirected to Stripe-hosted checkout page
  → User enters payment info
  → Stripe processes payment
  → Stripe sends webhook to stripe-webhook edge function
  → Webhook updates subscriptions table in Supabase
  → Frontend reads subscription status via use-auth hook
  → Premium features unlocked
```

### Managing Subscriptions

Users can manage their subscription via the Stripe Customer Portal:
- Dashboard → Account/Settings → "Manage Billing" button
- Calls `create-portal` edge function
- Redirects to Stripe-hosted portal
- Users can cancel, update payment method, etc.
