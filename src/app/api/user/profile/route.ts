import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Charity from '@/lib/models/Charity';
import Draw from '@/lib/models/Draw';
import { calculateCharityContribution } from '@/lib/subscription';

export async function GET(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [selectedCharity, publishedDraws, upcomingDraws] = await Promise.all([
    user.charityId ? Charity.findById(user.charityId) : null,
    Draw.countDocuments({ status: 'published' }),
    Draw.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(3).select('date mode status numbers'),
  ]);

  const totalWon = user.winnings.reduce((sum: number, winning: { amount: number }) => sum + winning.amount, 0);

  return NextResponse.json({
    id: user._id,
    email: user.email,
    role: user.role,
    subscription: user.subscription,
    charityId: user.charityId,
    charity: selectedCharity,
    contributionPercent: user.contributionPercent,
    charityContributionEstimate: calculateCharityContribution(user.subscription.plan, user.contributionPercent),
    scores: user.scores,
    winnings: user.winnings,
    participationSummary: {
      drawsEntered: user.subscription.status === 'active' ? publishedDraws : 0,
      upcomingDraws,
      totalWon,
    }
  });
}
