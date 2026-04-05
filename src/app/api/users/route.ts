import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const users = await User.find({}).populate('charityId').select('email role subscription charityId contributionPercent scores winnings');
  return NextResponse.json(users.map((entry) => ({
    id: entry._id.toString(),
    _id: entry._id.toString(),
    email: entry.email,
    role: entry.role,
    subscription: entry.subscription,
    charityId: typeof entry.charityId === 'object' && entry.charityId ? entry.charityId._id.toString() : entry.charityId?.toString(),
    selectedCharity: typeof entry.charityId === 'object' ? entry.charityId : null,
    contributionPercent: entry.contributionPercent,
    scores: entry.scores,
    winnings: entry.winnings,
  })));
}
