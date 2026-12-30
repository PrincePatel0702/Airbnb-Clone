const express = require('express');
const Review = require('../models/Review');
const Listing = require('../models/Listing');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/listing/:listingId', async (req, res) => {
  const reviews = await Review.find({ listing: req.params.listingId })
    .populate('author', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

router.post('/', auth, async (req, res) => {
  try {
    const { listingId, rating, comment } = req.body;
    const review = await Review.create({
      listing: listingId,
      author: req.user.id,
      rating: Number(rating),
      comment
    });

    // Aggregate average rating on the listing
    const stats = await Review.aggregate([
      { $match: { listing: review.listing } },
      { $group: { _id: '$listing', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (stats.length > 0) {
      await Listing.findByIdAndUpdate(listingId, {
        averageRating: Number(stats[0].avg.toFixed(1)),
        reviewCount: stats[0].count
      });
    }

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// A host may respond only to a review on one of their own listings.
router.patch('/:reviewId/response', auth, async (req, res) => {
  try {
    const { response } = req.body;
    if (!response || !response.trim()) return res.status(400).json({ message: 'Response cannot be empty' });
    const review = await Review.findById(req.params.reviewId).populate('listing', 'host');
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (String(review.listing.host) !== String(req.user.id)) return res.status(403).json({ message: 'Only the listing host can respond' });
    review.hostResponse = response.trim(); review.hostRespondedAt = new Date();
    await review.save();
    res.json(review);
  } catch (err) { res.status(500).json({ message: 'Unable to save host response' }); }
});

module.exports = router;