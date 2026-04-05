import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Charity from '@/lib/models/Charity';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  await dbConnect();
  const search = request.nextUrl.searchParams.get('search');
  const category = request.nextUrl.searchParams.get('category');
  const featured = request.nextUrl.searchParams.get('featured');
  const query: Record<string, unknown> = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  if (category) query.category = category;
  if (featured === 'true') query.featured = true;

  const charities = await Charity.find(query).sort({ featured: -1, createdAt: -1 });
  return NextResponse.json(charities);
}

export async function POST(request: NextRequest) {
  await dbConnect();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await getUserFromToken(token);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { name, description, image, category, location, featured, tags, events } = await request.json();
  if (!name || !description) {
    return NextResponse.json({ error: 'Name and description are required' }, { status: 400 });
  }

  const charity = new Charity({
    name,
    description,
    image,
    category,
    location,
    featured: Boolean(featured),
    tags: Array.isArray(tags) ? tags : [],
    events: Array.isArray(events) ? events : [],
  });
  await charity.save();

  return NextResponse.json(charity, { status: 201 });
}
