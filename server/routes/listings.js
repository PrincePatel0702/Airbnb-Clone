const express = require('express');
const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const { auth, requireHost } = require('../middleware/auth');

const router = express.Router();

// GET /api/listings supports keyword, price, guest, category, type, amenities and sorting filters.
router.get('/', async (req, res) => {
  try {
    const { location, q, minPrice, maxPrice, guests, category, propertyType, amenities, sort = 'recommended' } = req.query;
    const filter = {};
    const searchText = String(q || location || '').trim();
    if (searchText) {
      const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { location: { $regex: escaped, $options: 'i' } },
        { title: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } }
      ];
    }
    const priceFilter = {};
    if (minPrice !== undefined && minPrice !== '') priceFilter.$gte = Math.max(0, Number(minPrice));
    if (maxPrice !== undefined && maxPrice !== '') priceFilter.$lte = Number(maxPrice);
    if (Object.keys(priceFilter).length) filter.pricePerNight = priceFilter;
    if (guests) filter.maxGuests = { $gte: Number(guests) };
    if (['Villa', 'Beach', 'Mountain', 'City', 'Stay'].includes(category)) filter.category = category;
    if (propertyType && propertyType !== 'Any') filter.propertyType = propertyType;
    if (amenities) {
      const requestedAmenities = String(amenities).split(',').map((x) => x.trim()).filter(Boolean);
      if (requestedAmenities.length) filter.amenities = { $all: requestedAmenities };
    }
    let query = Listing.find(filter).populate('host', 'name');
    if (sort === 'price-low') query = query.sort({ pricePerNight: 1 });
    else if (sort === 'price-high') query = query.sort({ pricePerNight: -1 });
    else if (sort === 'rating') query = query.sort({ averageRating: -1, reviewCount: -1 });
    else query = query.sort({ createdAt: -1 });
    const listings = await query.limit(100);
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

// PATCH /api/listings/:id (Owner host only)
router.patch('/:id', auth, requireHost, async (req, res) => {
  try {
    const allowed = ['title', 'description', 'location', 'category', 'propertyType', 'pricePerNight', 'maxGuests', 'bedrooms', 'beds', 'bathrooms', 'amenities', 'images'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.pricePerNight !== undefined) updates.pricePerNight = Number(updates.pricePerNight);
    if (updates.maxGuests !== undefined) updates.maxGuests = Number(updates.maxGuests);
    const listing = await Listing.findOneAndUpdate(
      { _id: req.params.id, host: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!listing) return res.status(404).json({ message: 'Listing not found or unauthorized' });
    res.json(listing);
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
