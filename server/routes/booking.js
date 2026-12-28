const express = require('express');
const Booking = require('../models/Booking');
const Listing = require('../models/Listing');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get booked dates for a listing (public for calendar blocking)
router.get('/listing/:listingId', async (req, res) => {
  const bookings = await Booking.find({
    listing: req.params.listingId,
    status: 'confirmed'
  }).select('checkIn checkOut');
  res.json(bookings);
});

// Create booking with overlap prevention
router.post('/', auth, async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guests } = req.body;
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (end <= start) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    // Overlap check: existing.checkIn < new.checkOut && existing.checkOut > new.checkIn
    const conflict = await Booking.findOne({
      listing: listingId,
      status: 'confirmed',
      checkIn: { $lt: end },
      checkOut: { $gt: start }
    });

    if (conflict) {
      return res.status(409).json({ message: 'Selected dates are already booked' });
    }

    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * listing.pricePerNight;

    const booking = await Booking.create({
      listing: listingId,
      guest: req.user.id,
      checkIn: start,
      checkOut: end,
      guests,
      totalPrice
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;