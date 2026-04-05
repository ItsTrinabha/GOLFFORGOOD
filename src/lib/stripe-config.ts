import Stripe from 'stripe';

function isPlaceholder(value: string | undefined) {
  if (!value) return true;
  return value.includes('...') || value.includes('Replace with actual');
}

export function getStripeConfigError(plan: 'monthly' | 'yearly') {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const domain = process.env.NEXT_PUBLIC_DOMAIN;
  const priceId = plan === 'yearly' ? process.env.STRIPE_PRICE_YEARLY : process.env.STRIPE_PRICE_MONTHLY;

  if (isPlaceholder(secretKey)) return 'Invalid STRIPE_SECRET_KEY in .env.local';
  if (isPlaceholder(priceId)) return `Invalid ${plan === 'yearly' ? 'STRIPE_PRICE_YEARLY' : 'STRIPE_PRICE_MONTHLY'} in .env.local`;
  if (isPlaceholder(domain)) return 'Invalid NEXT_PUBLIC_DOMAIN in .env.local';

  return null;
}

export function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (isPlaceholder(secretKey)) {
    throw new Error('Invalid STRIPE_SECRET_KEY in environment');
  }

  return new Stripe(secretKey as string);
}
