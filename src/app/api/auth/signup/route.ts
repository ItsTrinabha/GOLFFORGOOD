import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import Charity from '@/lib/models/Charity';
import { getSubscriptionEndDate } from '@/lib/subscription';
import { getStripeClient, getStripeConfigError } from '@/lib/stripe-config';
import { activateTestSubscription, isStripeEnabled } from '@/lib/payment-mode';
import type { SubscriptionPlan } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { email, password, charityId, contributionPercent, plan } = await request.json();
    const selectedPlan = (plan ?? 'monthly') as SubscriptionPlan;
    const normalizedContribution = Number(contributionPercent || 10);

    if (!email || !password || !charityId) {
      return NextResponse.json({ error: 'Email, password, and charity are required' }, { status: 400 });
    }

    if (normalizedContribution < 10 || normalizedContribution > 100) {
      return NextResponse.json({ error: 'Contribution percent must be between 10 and 100' }, { status: 400 });
    }

    const charity = await Charity.findById(charityId);
    if (!charity) {
      return NextResponse.json({ error: 'Selected charity was not found' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.subscription?.status === 'active') {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const user = existingUser ?? new User({ email });
    user.passwordHash = passwordHash;
    user.charityId = charityId;
    user.contributionPercent = normalizedContribution;
    user.subscription = {
      ...user.subscription,
      plan: selectedPlan,
      status: 'pending',
      startDate: new Date(),
      endDate: getSubscriptionEndDate(selectedPlan),
    };

    await user.save();

    if (!isStripeEnabled()) {
      await activateTestSubscription({
        userId: user._id.toString(),
        charityId,
        contributionPercent: normalizedContribution,
        plan: selectedPlan,
      });

      return NextResponse.json({
        sessionUrl: '/dashboard?payment=success&mode=test'
      });
    }

    const stripeConfigError = getStripeConfigError(selectedPlan);
    const priceId = selectedPlan === 'yearly' ? process.env.STRIPE_PRICE_YEARLY : process.env.STRIPE_PRICE_MONTHLY;
    if (stripeConfigError || !priceId || !process.env.NEXT_PUBLIC_DOMAIN) {
      return NextResponse.json({ error: stripeConfigError ?? 'Payment configuration is incomplete' }, { status: 500 });
    }

    try {
      const stripe = getStripeClient();
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price: priceId,
          quantity: 1,
        }],
        mode: 'subscription',
        success_url: `${process.env.NEXT_PUBLIC_DOMAIN}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_DOMAIN}/signup`,
        customer_email: email,
        metadata: {
          userId: user._id.toString(),
          charityId,
          contributionPercent: String(normalizedContribution),
          plan: selectedPlan,
        }
      });

      return NextResponse.json({ sessionUrl: session.url });
    } catch (error) {
      if (!existingUser) {
        await User.findByIdAndDelete(user._id);
      }

      console.error('Stripe signup session creation failed:', error);
      return NextResponse.json({ error: 'Unable to start checkout session' }, { status: 500 });
    }
  } catch (error) {
    console.error('Signup failed:', error);
    return NextResponse.json({ error: 'Signup failed' }, { status: 500 });
  }
}
