import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import Draw from '@/lib/models/Draw';
import Charity from '@/lib/models/Charity';

export async function GET(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ 'subscription.status': 'active' });
  const totalDraws = await Draw.countDocuments();
  const publishedDraws = await Draw.countDocuments({ status: 'published' });
  
  const totalPrizePool = await Draw.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: null, total: { $sum: '$prizePool' } } }
  ]);
  
  const charityDonations = await Charity.aggregate([
    { $group: { _id: null, total: { $sum: '$totalDonations' } } }
  ]);

  const publishedEntries = await Draw.find({ status: 'published' }).select('winners');
  const drawStats = publishedEntries.reduce((stats, draw) => {
    stats['5match'] += draw.winners[5].length;
    stats['4match'] += draw.winners[4].length;
    stats['3match'] += draw.winners[3].length;
    return stats;
  }, { '5match': 0, '4match': 0, '3match': 0 });

  return NextResponse.json({
    totalUsers,
    activeUsers,
    totalDraws,
    publishedDraws,
    totalPrizePool: totalPrizePool[0]?.total || 0,
    charityDonations: charityDonations[0]?.total || 0,
    drawStats
  });
}
