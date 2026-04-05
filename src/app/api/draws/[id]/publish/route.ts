import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Draw from '@/lib/models/Draw';
import User from '@/lib/models/User';
import { sendEmail } from '@/lib/email';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await getUserFromToken(token);
  if (!admin || admin.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const draw = await Draw.findById(id);
  if (!draw || draw.status !== 'simulated') return NextResponse.json({ error: 'Invalid draw' }, { status: 400 });

  // Calculate amounts
  const amounts = draw.tierPrizeAmounts;

  for (const tier of ['5', '4', '3'] as const) {
    const count = draw.winners[tier].length;
    if (count > 0) {
      const amount = amounts[tier];
      for (const userId of draw.winners[tier]) {
        await User.findByIdAndUpdate(userId, {
          $push: {
            winnings: {
              drawId: draw._id,
              tier: parseInt(tier),
              amount,
              status: 'pending'
            }
          }
        });
        // Send email
        const user = await User.findById(userId);
        if (user) {
          await sendEmail(user.email, 'Draw Results', `Congratulations! You won $${amount.toFixed(2)} in the ${tier}-match tier.`);
        }
      }
    }
  }

  draw.status = 'published';
  await draw.save();

  return NextResponse.json(draw);
}
