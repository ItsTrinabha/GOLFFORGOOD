import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { proof } = await request.json();

  // Find and update the winning
  const winningIndex = user.winnings.findIndex((winning: { _id: { toString: () => string } }) => winning._id.toString() === id);
  if (winningIndex === -1) return NextResponse.json({ error: 'Winning not found' }, { status: 404 });

  user.winnings[winningIndex].proof = proof;
  user.winnings[winningIndex].status = 'submitted';
  await user.save();

  return NextResponse.json({ success: true });
}
