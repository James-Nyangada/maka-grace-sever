const mongoose = require('mongoose');

const PackageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: function() { return !this.isDraft; },
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
  },
  destination: {
    type: String,
  },
  category: {
    type: String,
    enum: ['Safaris', 'Beach', 'Hiking', 'Cultural', 'Honeymoon', 'Corporate', 'Weekend', 'International'],
  },
  packageType: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public'
  },
  duration: {
    type: String,
  },
  groupSize: {
    type: String,
  },
  route: {
    type: String,
  },
  tourClass: {
    type: String,
  },
  highlights: [{ type: String }],
  packageActivities: [{ type: String }],
  pricing: [{
    title: { type: String },
    price: { type: Number },
    priceKSH: { type: Number }
  }],
  // Structured rate table used for the season / group-size price table and
  // the booking form's price estimate. Prices are per person.
  //   season: 'low' (Apr–May), 'mid' (Jan–Mar, Jun, Nov–Dec), 'peak' (Jul–Oct) or 'all'
  //   tier:   'budget' | 'midrange' | 'luxury'
  //   priceUSD: non-resident price, priceKES: Kenya resident price
  rates: [{
    season: { type: String, enum: ['low', 'mid', 'peak', 'all'], default: 'all' },
    tier: { type: String, enum: ['budget', 'midrange', 'luxury'], default: 'midrange' },
    minPax: { type: Number, default: 1, min: 1 },
    maxPax: { type: Number, default: 1, min: 1 },
    priceUSD: { type: Number },
    priceKES: { type: Number },
  }],
  // Short package-specific FAQ (also emitted as FAQPage schema on the website)
  faqs: [{
    question: { type: String, trim: true },
    answer: { type: String, trim: true },
  }],
  isBestSeller: {
    type: Boolean,
    default: false,
  },
  priceFrom: {
    type: Number,
  },
  priceFromKSH: {
    type: Number,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  badge: {
    type: String,
    enum: ['popular', 'limited', 'new', 'null', null, ''],
    default: 'null'
  },
  overview: {
    type: String,
  },
  itinerary: [{
    dayNumber: { type: Number },
    title: { type: String },
    description: { type: String },
    activities: [{ type: String }]
  }],
  inclusions: [{ type: String }],
  exclusions: [{ type: String }],
  meals: { type: String },
  transport: { type: String },
  accommodation: { type: String },
  imageUrl: { type: String },
  galleryUrls: [{ type: String }],
  isActive: {
    type: Boolean,
    default: true,
  },
  status: {
    type: String,
    enum: ['active', 'on-offer', 'inactive'],
    default: 'active'
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isDraft: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Pre-save hook to create slug from name and calculate lowest price
PackageSchema.pre('save', async function(next) {
  // Lowest positive price across the simple pricing list and the rate table.
  // Zero / empty prices are ignored so a package without a real price shows
  // "Price on request" instead of "$0" or "$undefined".
  if (this.isNew || this.isModified('pricing') || this.isModified('rates')) {
    const positive = (v) => typeof v === 'number' && !isNaN(v) && v > 0;
    const usd = [
      ...(this.pricing || []).map(p => p.price),
      ...(this.rates || []).map(r => r.priceUSD),
    ].filter(positive);
    const kes = [
      ...(this.pricing || []).map(p => p.priceKSH),
      ...(this.rates || []).map(r => r.priceKES),
    ].filter(positive);
    this.priceFrom = usd.length ? Math.min(...usd) : 0;
    this.priceFromKSH = kes.length ? Math.min(...kes) : 0;
  }

  if (this.isModified('name') || !this.slug) {
    let baseSlug = (this.name || 'draft-package')
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
      
    let uniqueSlug = baseSlug;
    let count = 1;
    let existingPackage = await mongoose.models.Package.findOne({ slug: uniqueSlug });
    
    // Check for collision
    while (existingPackage && existingPackage._id.toString() !== this._id.toString()) {
      uniqueSlug = `${baseSlug}-${++count}`;
      existingPackage = await mongoose.models.Package.findOne({ slug: uniqueSlug });
    }
    
    this.slug = uniqueSlug;
  }
  next();
});

module.exports = mongoose.model('Package', PackageSchema);
