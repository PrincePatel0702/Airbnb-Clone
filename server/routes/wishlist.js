const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'favorites', populate: { path: 'host', select: 'name' }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.favorites || []);
  } catch (err) {
    res.status(500).json({ message: 'Unable to load wishlist' });
  }
});

router.put('/:listingId', auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.listingId)) return res.status(400).json({ message: 'Invalid listing id' });
    const listingExists = await Listing.exists({ _id: req.params.listingId });
    if (!listingExists) return res.status(404).json({ message: 'Listing not found' });
    const user = await User.findById(req.user.id);
    const id = req.params.listingId;
    const alreadySaved = user.favorites.some((item) => String(item) === id);
    if (alreadySaved) user.favorites.pull(id);
    else user.favorites.addToSet(id);
    await user.save();
    res.json({ saved: !alreadySaved, message: alreadySaved ? 'Removed from wishlist' : 'Added to wishlist' });
  } catch (err) {
    res.status(500).json({ message: 'Unable to update wishlist' });
  }
});

module.exports = router;
