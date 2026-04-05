import mongoose from 'mongoose';

const DrawSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  mode: { type: String, enum: ['random', 'algorithmic'], required: true },
  numbers: [{ type: Number, min: 1, max: 45 }], // 5 numbers
  winners: {
    5: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    4: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    3: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  prizePool: { type: Number, required: true },
  jackpotRollover: { type: Number, default: 0 }, // carried forward from previous draw
  participantCount: { type: Number, default: 0 },
  tierPools: {
    5: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    3: { type: Number, default: 0 }
  },
  tierPrizeAmounts: {
    5: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    3: { type: Number, default: 0 }
  },
  status: { type: String, enum: ['simulated', 'published'], default: 'simulated' }
}, { timestamps: true });

export default mongoose.models.Draw || mongoose.model('Draw', DrawSchema);
