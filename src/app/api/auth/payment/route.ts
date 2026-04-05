import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromToken } from '@/lib/auth';
import { getSubscriptionEndDate } from '@/lib/subscription';
import { getStripeClient, getStripeConfigError } from '@/lib/stripe-config';
import { activateTestSubscription, isStripeEnabled } from '@/lib/payment-mode';
import type { SubscriptionPlan } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await getUserFromToken(token);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const { plan, charityId, contributionPercent } = await req.json();
    const selectedPlan = (plan ?? user.subscription.plan) as SubscriptionPlan;

    // Update user with new plan details
    user.subscription.plan = selectedPlan;
    user.subscription.status = 'pending';
    user.subscription.startDate = new Date();
    user.subscription.endDate = getSubscriptionEndDate(selectedPlan);
    user.charityId = charityId;
    user.contributionPercent = contributionPercent;
    await user.save();

    if (!isStripeEnabled()) {
      await activateTestSubscription({
        userId: user._id.toString(),
        charityId: String(charityId ?? '') || undefined,
        contributionPercent: Number(contributionPercent ?? user.contributionPercent),
        plan: selectedPlan,
      });

      return NextResponse.json({
        sessionUrl: '/dashboard?payment=success&mode=test'
      });
    }

    const stripeConfigError = getStripeConfigError(selectedPlan);
    const priceId = selectedPlan === 'monthly' ? process.env.STRIPE_PRICE_MONTHLY : process.env.STRIPE_PRICE_YEARLY;
    if (stripeConfigError || !priceId || !process.env.NEXT_PUBLIC_DOMAIN) {
      return NextResponse.json({ error: stripeConfigError ?? 'Payment configuration is incomplete' }, { status: 500 });
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_DOMAIN}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_DOMAIN}/dashboard`,
      metadata: {
        userId: user._id.toString(),
        charityId: String(charityId ?? ''),
        contributionPercent: String(contributionPercent ?? user.contributionPercent),
        plan: selectedPlan,
      },
    });

    return NextResponse.json({ sessionUrl: session.url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
