import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  await dbConnect();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const user = await User.findById(userId);

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  if (body.role) user.role = body.role;
  if (body.charityId !== undefined) user.charityId = body.charityId || undefined;
  if (body.contributionPercent !== undefined) user.contributionPercent = Number(body.contributionPercent);

  if (body.subscription) {
    user.subscription = {
      ...user.subscription,
      ...body.subscription,
      startDate: body.subscription.startDate ? new Date(body.subscription.startDate) : user.subscription.startDate,
      endDate: body.subscription.endDate ? new Date(body.subscription.endDate) : user.subscription.endDate,
    };
  }

  if (Array.isArray(body.scores)) {
    user.scores = body.scores.map((score: { score: number; date: string }) => ({
      score: Number(score.score),
      date: new Date(score.date),
    }));
  }

  await user.save();
  await user.populate('charityId');

  return NextResponse.json(user);
}
