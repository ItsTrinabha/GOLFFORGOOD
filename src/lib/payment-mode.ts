import Charity from '@/lib/models/Charity';
import User from '@/lib/models/User';
import { calculateCharityContribution, getSubscriptionEndDate } from '@/lib/subscription';
import type { SubscriptionPlan } from '@/lib/types';

export function isStripeEnabled() {
  return process.env.USE_STRIPE_CHECKOUT === 'true';
}

export async function activateTestSubscription(options: {
  userId: string;
  charityId?: string;
  contributionPercent: number;
  plan: SubscriptionPlan;
}) {
  const { userId, charityId, contributionPercent, plan } = options;

  await User.findByIdAndUpdate(userId, {
    charityId,
    contributionPercent,
    'subscription.status': 'active',
    'subscription.plan': plan,
    'subscription.startDate': new Date(),
    'subscription.endDate': getSubscriptionEndDate(plan),
    'subscription.stripeSubscriptionId': undefined,
    'subscription.stripeCustomerId': undefined,
  });

  if (charityId) {
    const amount = calculateCharityContribution(plan, contributionPercent);
    if (amount > 0) {
      await Charity.findByIdAndUpdate(charityId, {
        $inc: { totalDonations: amount }
      });
    }
  }
}
