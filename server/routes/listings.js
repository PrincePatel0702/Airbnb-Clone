const express = require('express');
const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const { auth, requireHost } = require('../middleware/auth');

const router = express.Router();

// GET /api/listings?location=&maxPrice=&guests=&category=
router.get('/', async (req, res) => {
  try {
    const { location, maxPrice, guests, category } = req.query;
    const filter = {};
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (maxPrice) filter.pricePerNight = { $lte: Number(maxPrice) };
    if (guests) filter.maxGuests = { $gte: Number(guests) };
    if (category && category !== 'All') filter.category = category;

    const listings = await Listing.find(filter).populate('host', 'name').sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/listings/my/listings (Host Dashboard)
router.get('/my/listings', auth, requireHost, async (req, res) => {
  const listings = await Listing.find({ host: req.user.id }).sort({ createdAt: -1 });
  res.json(listings);
});

// GET /api/listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('host', 'name email');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/listings (Host only)
router.post('/', auth, requireHost, async (req, res) => {
  try {
    const listing = await Listing.create({ ...req.body, host: req.user.id });
    res.status(201).json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/listings/:id (Owner host only)
router.delete('/:id', auth, requireHost, async (req, res) => {
  const listing = await Listing.findOne({ _id: req.params.id, host: req.user.id });
  if (!listing) return res.status(404).json({ message: 'Listing not found or unauthorized' });
  const activeBooking = await Booking.exists({ listing: listing._id, status: { $in: ['pending', 'confirmed'] } });
  if (activeBooking) return res.status(409).json({ message: 'This listing has active reservations. Cancel or complete them before deleting it.' });
  await listing.deleteOne();
  res.json({ message: 'Listing deleted' });
});

module.exports = router;
