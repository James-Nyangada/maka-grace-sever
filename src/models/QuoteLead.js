const mongoose = require('mongoose');

// A quote that a visitor started on the website. It is saved step by step so
// the team can follow up even when the visitor never presses "Send".
const QuoteLeadSchema = new mongoose.Schema({
  // Random id generated in the visitor's browser; one lead per quote attempt
  sessionId: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  nationality: { type: String, trim: true },
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
  packageName: { type: String },
  travelMonth: { type: String },
  adults: { type: Number },
  children: { type: Number },
  residency: { type: String, enum: ['resident', 'non-resident', null, ''] },
  accommodationPref: { type: String, enum: ['budget', 'midrange', 'luxury', null, ''] },
  estimateText: { type: String },
  lastStep: { type: Number, default: 1 },
  completed: { type: Boolean, default: false },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  source: { type: String }, // page path the quote was started on
}, { timestamps: true });

module.exports = mongoose.model('QuoteLead', QuoteLeadSchema);
