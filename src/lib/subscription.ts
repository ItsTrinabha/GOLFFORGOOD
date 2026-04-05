import type { SubscriptionPlan } from '@/lib/types';

export const PLAN_PRICES: Record<SubscriptionPlan, number> = {
  monthly: 9.99,
  yearly: 99,
};

export const PRIZE_POOL_SHARE = Number(process.env.PRIZE_POOL_SHARE ?? 0.5);

export const DRAW_TIER_SHARES = {
  5: 0.4,
  4: 0.35,
  3: 0.25,
} as const;

export function getPlanPrice(plan: SubscriptionPlan) {
  return PLAN_PRICES[plan];
}

export function getMonthlyEquivalentPrice(plan: SubscriptionPlan) {
  return plan === 'yearly' ? PLAN_PRICES.yearly / 12 : PLAN_PRICES.monthly;
}

export function calculatePrizeContribution(plan: SubscriptionPlan) {
  return Number((getMonthlyEquivalentPrice(plan) * PRIZE_POOL_SHARE).toFixed(2));
}

export function calculateCharityContribution(plan: SubscriptionPlan, contributionPercent: number) {
  return Number((getMonthlyEquivalentPrice(plan) * (contributionPercent / 100)).toFixed(2));
}

export function getSubscriptionEndDate(plan: SubscriptionPlan, startDate = new Date()) {
  const nextDate = new Date(startDate);
  if (plan === 'yearly') {
    nextDate.setFullYear(nextDate.getFullYear() + 1);
  } else {
    nextDate.setMonth(nextDate.getMonth() + 1);
  }
  return nextDate;
}
