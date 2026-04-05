require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env.local') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['subscriber', 'admin'], default: 'subscriber' },
  subscription: {
    plan: { type: String, enum: ['monthly', 'yearly'], required: true },
    status: { type: String, enum: ['active', 'cancelled', 'lapsed'], required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    stripeSubscriptionId: { type: String }
  },
  charityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' },
  contributionPercent: { type: Number, min: 10, max: 100, default: 10 },
  scores: [{ date: Date, score: Number }],
  winnings: [{
    drawId: { type: mongoose.Schema.Types.ObjectId, ref: 'Draw', required: true },
    tier: { type: Number, enum: [3, 4, 5], required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'paid'], required: true },
    proof: { type: String }
  }]
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function createAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  const email = 'admin@golfcharity.com';
  const password = 'admin123'; // Change this

  const existingAdmin = await User.findOne({ email });
  if (existingAdmin) {
    console.log('Admin user already exists');
    process.exit(0);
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
  console.log('Admin user created successfully');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('Please change the password after first login');

  await mongoose.disconnect();
}

createAdmin().catch(console.error);