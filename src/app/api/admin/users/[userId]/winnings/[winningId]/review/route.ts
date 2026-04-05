import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ userId: string; winningId: string }> }) {
  const { userId, winningId } = await params;
  await dbConnect();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { status } = await request.json();
  if (!['approved', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'Invalid review status' }, { status: 400 });
  }

  const user = await User.findById(userId);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const winning = user.winnings.id(winningId);
  if (!winning) return NextResponse.json({ error: 'Winning not found' }, { status: 404 });

  winning.status = status;
  winning.reviewedAt = new Date();
  await user.save();

  return NextResponse.json({ message: `Winning ${status}` });
}
