import mongoose from 'mongoose';

const CharitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String },
  category: { type: String },
  location: { type: String },
  featured: { type: Boolean, default: false },
  tags: [{ type: String }],
  events: [{ title: String, date: Date, description: String }],
  totalDonations: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.Charity || mongoose.model('Charity', CharitySchema);
