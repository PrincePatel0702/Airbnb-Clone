const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true },
  hostResponse: { type: String, default: '', trim: true },
  hostRespondedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);