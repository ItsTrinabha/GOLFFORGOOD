import mongoose from 'mongoose';

const ScoreSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  score: { type: Number, required: true, min: 1, max: 45 }
});

const SubscriptionSchema = new mongoose.Schema({
  plan: { type: String, enum: ['monthly', 'yearly'], required: true },
  status: { type: String, enum: ['pending', 'active', 'cancelled', 'lapsed'], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  stripeSubscriptionId: { type: String },
  stripeCustomerId: { type: String }
});

const WinningSchema = new mongoose.Schema({
  drawId: { type: mongoose.Schema.Types.ObjectId, ref: 'Draw', required: true },
  tier: { type: Number, enum: [3, 4, 5], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'submitted', 'approved', 'rejected', 'paid'], required: true },
  proof: { type: String },
  reviewedAt: { type: Date }
});

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['subscriber', 'admin'], default: 'subscriber' },
  subscription: SubscriptionSchema,
  charityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' },
  contributionPercent: { type: Number, min: 10, max: 100, default: 10 },
  scores: [ScoreSchema], // max 5, handled in code
  winnings: [WinningSchema]
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
