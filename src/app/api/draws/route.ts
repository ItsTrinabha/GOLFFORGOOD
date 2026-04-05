import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Draw from '@/lib/models/Draw';
import User from '@/lib/models/User';
import { calculatePrizeContribution, DRAW_TIER_SHARES } from '@/lib/subscription';
import type { SubscriptionPlan } from '@/lib/types';

export async function GET(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const draws = await Draw.find({}).sort({ date: -1 });
  return NextResponse.json(draws);
}

export async function POST(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { mode, date } = await request.json();

  // Generate numbers
  let numbers: number[];
  if (mode === 'random') {
    const set = new Set<number>();
    while (set.size < 5) {
      set.add(Math.floor(Math.random() * 45) + 1);
    }
    numbers = Array.from(set);
  } else {
    // Algorithmic
    const allScores = await User.aggregate([
      { $match: { 'subscription.status': 'active' } },
      { $unwind: '$scores' },
      { $group: { _id: '$scores.score', count: { $sum: 1 } } }
    ]);
    const freq: { [key: number]: number } = {};
    allScores.forEach((item: { _id: number; count: number }) => {
      freq[item._id] = item.count;
    });
    const scores = Array.from({ length: 45 }, (_, i) => i + 1).sort((a, b) => (freq[a] || 0) - (freq[b] || 0));
    numbers = scores.slice(0, 5);
  }

  // Find winners
  const activeUsers = await User.find({ 'subscription.status': 'active' }).select('_id scores subscription');
  const winners: { [key: number]: string[] } = { 5: [], 4: [], 3: [] };
  for (const activeUser of activeUsers) {
    const matches = activeUser.scores.filter((scoreEntry: { score: number }) => numbers.includes(scoreEntry.score)).length;
    if (matches >= 3) {
      winners[matches].push(activeUser._id.toString());
    }
  }

  const basePrizePool = activeUsers.reduce((sum: number, activeUser: { subscription: { plan: SubscriptionPlan } }) => {
    return sum + calculatePrizeContribution(activeUser.subscription.plan);
  }, 0);

  // Get previous draw's jackpot rollover
  const previousDraw = await Draw.findOne({ status: 'published' }).sort({ date: -1 });
  const jackpotRollover = previousDraw && previousDraw.winners[5].length === 0 ? previousDraw.tierPools[5] : 0;
  const totalPrizePool = Number((basePrizePool + jackpotRollover).toFixed(2));
  const tierPools = {
    5: Number((totalPrizePool * DRAW_TIER_SHARES[5]).toFixed(2)),
    4: Number((totalPrizePool * DRAW_TIER_SHARES[4]).toFixed(2)),
    3: Number((totalPrizePool * DRAW_TIER_SHARES[3]).toFixed(2)),
  };
  const tierPrizeAmounts = {
    5: winners[5].length ? Number((tierPools[5] / winners[5].length).toFixed(2)) : 0,
    4: winners[4].length ? Number((tierPools[4] / winners[4].length).toFixed(2)) : 0,
    3: winners[3].length ? Number((tierPools[3] / winners[3].length).toFixed(2)) : 0,
  };

  const draw = new Draw({
    date: new Date(date),
    mode,
    numbers,
    winners,
    prizePool: totalPrizePool,
    jackpotRollover,
    participantCount: activeUsers.length,
    tierPools,
    tierPrizeAmounts,
    status: 'simulated'
  });

  await draw.save();

  return NextResponse.json(draw);
}
