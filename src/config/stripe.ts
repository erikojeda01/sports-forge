/**
 * Stripe price configuration for Silent Edge.
 *
 * These are the actual Stripe Price IDs from the Silent Edge product.
 * Environment variables can override them (useful for switching test ↔ live).
 */
export const STRIPE_PRICES = {
  weekly: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_WEEKLY || '',
    planKey: 'weekly' as const,
    amount: 14.99,
    period: '/week',
    label: 'Weekly',
  },
  monthly: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_MONTHLY || '',
    planKey: 'monthly' as const,
    amount: 49.99,
    period: '/month',
    label: 'Monthly',
  },
  annual: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_ANNUAL || '',
    planKey: 'annual' as const,
    amount: 349.99,
    period: '/year',
    label: 'Annual',
  },
} as const;

/** Valid price IDs for server-side validation */
export const VALID_PRICE_IDS = new Set(
  Object.values(STRIPE_PRICES).map(p => p.priceId),
);

export type PlanKey = keyof typeof STRIPE_PRICES;
