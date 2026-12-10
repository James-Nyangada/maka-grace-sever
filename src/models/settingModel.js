const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  officeLocation: { 
    type: String, 
    default: "Nairobi, Kenya\n(office coming soon)" 
  },
  phoneNumber: { 
    type: String, 
    default: "+254 705 794 254" 
  },
  contactPerson: { 
    type: String, 
    default: "Mary Kala" 
  },
  emailAddress: { 
    type: String, 
    default: "makagraceholdings@gmail.com" 
  },
  workingHours: { 
    type: String, 
    default: "Monday – Sunday\n8:00 AM – 9:00 PM EAT" 
  },
  // WhatsApp number used for chat buttons (falls back to phoneNumber)
  whatsappNumber: { type: String, default: "" },
  // Trust strip on the homepage
  foundedYear: { type: Number },
  licenceNumber: { type: String, default: "" },
  licenceAuthority: { type: String, default: "Tourism Regulatory Authority (TRA)" },
  // Public review rating, e.g. from Google. When empty, the website uses the
  // average of approved testimonials instead.
  reviewRating: { type: Number, min: 0, max: 5 },
  reviewCount: { type: Number, min: 0 },
  reviewSource: { type: String, default: "Google" },
  // Booking promises shown on the booking page and thank-you page
  replyPromise: { type: String, default: "within 24 hours" },
  depositPercent: { type: Number, default: 30, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Setting', settingSchema);
