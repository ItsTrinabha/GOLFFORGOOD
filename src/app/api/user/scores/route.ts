import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { score, date } = await request.json();
  if (!score || score < 1 || score > 45) return NextResponse.json({ error: 'Invalid score' }, { status: 400 });

  user.scores.push({ score, date: new Date(date) });
  user.scores.sort((a: { date: Date }, b: { date: Date }) => new Date(b.date).getTime() - new Date(a.date).getTime());
  user.scores = user.scores.slice(0, 5);
  await user.save();

  return NextResponse.json(user.scores);
}

export async function PUT(request: NextRequest) {
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { scoreId, score, date } = await request.json();
  const existingScore = user.scores.id(scoreId);

  if (!existingScore) return NextResponse.json({ error: 'Score not found' }, { status: 404 });
  if (!score || score < 1 || score > 45) return NextResponse.json({ error: 'Invalid score' }, { status: 400 });

  existingScore.score = Number(score);
  existingScore.date = new Date(date);
  user.scores.sort((a: { date: Date }, b: { date: Date }) => new Date(b.date).getTime() - new Date(a.date).getTime());
  await user.save();

  return NextResponse.json(user.scores);
}
