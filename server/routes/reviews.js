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

module.exports = router;