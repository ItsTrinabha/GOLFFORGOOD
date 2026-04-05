import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Charity from '@/lib/models/Charity';

export async function POST(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { charityId, amount } = await request.json();
  if (!charityId || !amount || amount <= 0) return NextResponse.json({ error: 'Invalid donation' }, { status: 400 });

  const charity = await Charity.findById(charityId);
  if (!charity) return NextResponse.json({ error: 'Charity not found' }, { status: 404 });

  // For prototype, just record the donation
  charity.totalDonations += amount;
  await charity.save();

  return NextResponse.json({ message: 'Donation recorded successfully' });
}
