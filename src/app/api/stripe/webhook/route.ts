import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import Charity from '@/lib/models/Charity';
import { calculateCharityContribution, getSubscriptionEndDate } from '@/lib/subscription';
import { getStripeClient } from '@/lib/stripe-config';
import type { SubscriptionPlan } from '@/lib/types';

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

type InvoiceWithSubscription = Stripe.Invoice & {
  subscription?: string | Stripe.Subscription | null;
};

async function applyCharityContribution(userId: string, plan: SubscriptionPlan, contributionPercent: number, charityId?: string) {
  if (!charityId) return;
  const amount = calculateCharityContribution(plan, contributionPercent);
  if (amount <= 0) return;

  await Charity.findByIdAndUpdate(charityId, {
    $inc: { totalDonations: amount }
  });
  await User.findByIdAndUpdate(userId, { charityId, contributionPercent });
}

export async function POST(request: NextRequest) {
  await dbConnect();
  const sig = request.headers.get('stripe-signature') as string;
  const body = await request.text();
  const stripe = getStripeClient();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret!);
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Webhook signature verification failed.', err.message);
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      if (userId) {
        const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
        const plan = (session.metadata?.plan ?? 'monthly') as SubscriptionPlan;

        await User.findByIdAndUpdate(userId, {
          'subscription.status': 'active',
          'subscription.plan': plan,
          'subscription.startDate': new Date(),
          'subscription.endDate': getSubscriptionEndDate(plan),
          'subscription.stripeSubscriptionId': subscriptionId,
          'subscription.stripeCustomerId': typeof session.customer === 'string' ? session.customer : session.customer?.id
        });
      }
      break;

    case 'invoice.payment_succeeded':
      const invoice = event.data.object as InvoiceWithSubscription;
      const succeededSubscriptionId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
      if (succeededSubscriptionId) {
        const user = await User.findOne({ 'subscription.stripeSubscriptionId': succeededSubscriptionId });
        if (user) {
          const subscription = await stripe.subscriptions.retrieve(succeededSubscriptionId);
          const endDate = subscription.items.data[0]?.current_period_end
            ? new Date(subscription.items.data[0].current_period_end * 1000)
            : getSubscriptionEndDate(user.subscription.plan as SubscriptionPlan);
          user.subscription.status = 'active';
          user.subscription.endDate = endDate;
          await user.save();
          await applyCharityContribution(user._id.toString(), user.subscription.plan as SubscriptionPlan, user.contributionPercent, user.charityId?.toString());
        }
      }
      break;

    case 'invoice.payment_failed':
      const failedInvoice = event.data.object as InvoiceWithSubscription;
      const failedSubscriptionId = typeof failedInvoice.subscription === 'string' ? failedInvoice.subscription : failedInvoice.subscription?.id;
      if (failedSubscriptionId) {
        await User.findOneAndUpdate(
          { 'subscription.stripeSubscriptionId': failedSubscriptionId },
          { 'subscription.status': 'lapsed' }
        );
      }
      break;

    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object as Stripe.Subscription;
      await User.findOneAndUpdate(
        { 'subscription.stripeSubscriptionId': deletedSubscription.id },
        { 'subscription.status': 'cancelled' }
      );
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
