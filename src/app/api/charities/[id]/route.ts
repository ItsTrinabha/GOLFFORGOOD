import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Charity from '@/lib/models/Charity';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();
  const charity = await Charity.findById(id);
  if (!charity) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(charity);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const charity = await Charity.findByIdAndUpdate(id, body, { new: true, runValidators: true });
  if (!charity) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(charity);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const charity = await Charity.findByIdAndDelete(id);
  if (!charity) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
