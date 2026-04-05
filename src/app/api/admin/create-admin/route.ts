import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function POST(request: NextRequest) {
  await dbConnect();

  // Check if any admin already exists
  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    return NextResponse.json({ error: 'Admin user already exists' }, { status: 400 });
  }

  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = new User({
    email,
    passwordHash,
    role: 'admin',
    subscription: {
      plan: 'yearly',
      status: 'active',
      startDate: new Date(),
    },
    contributionPercent: 10
  });

  await admin.save();

  return NextResponse.json({ message: 'Admin user created successfully', email });
}