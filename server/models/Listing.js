const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  location: { type: String, required: true, index: true },
  category: { type: String, default: 'Stay' },
  propertyType: { type: String, default: 'Home' },
  pricePerNight: { type: Number, required: true, min: 1 },
  maxGuests: { type: Number, default: 2, min: 1 },
  bedrooms: { type: Number, default: 1, min: 0 },
  beds: { type: Number, default: 1, min: 1 },
  bathrooms: { type: Number, default: 1, min: 0 },
  amenities: [{ type: String, trim: true }],
  images: [{ type: String }],
  coordinates: {
    lat: { type: Number, default: 23.0225 },
    lng: { type: Number, default: 72.5714 }
  },
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

listingSchema.index({ title: 'text', description: 'text', location: 'text' });
module.exports = mongoose.model('Listing', listingSchema);
