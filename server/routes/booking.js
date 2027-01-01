const express = require("express");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const { auth, requireHost } = require("../middleware/auth");

const router = express.Router();
const populateBooking = (query) =>
  query
    .populate({
      path: "listing",
      select: "title location images pricePerNight host",
      populate: { path: "host", select: "name email" },
    })
    .populate("guest", "name email");

// Public calendar availability: cancelled bookings do not block dates.
router.get("/listing/:listingId", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.listingId))
      return res.status(400).json({ message: "Invalid listing id" });
    const bookings = await Booking.find({
      listing: req.params.listingId,
      status: { $in: ["pending", "confirmed"] },
    }).select("checkIn checkOut");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Unable to load booked dates" });
  }
});

router.get("/my-bookings", auth, async (req, res) => {
  try {
    const bookings = await populateBooking(
      Booking.find({ guest: req.user.id }),
    ).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Unable to load your bookings" });
  }
});

// Host can only see bookings for listings they own; guest fields are deliberately limited.
router.get("/host-bookings", auth, requireHost, async (req, res) => {
  try {
    const listings = await Listing.find({ host: req.user.id }).select("_id");
    const ids = listings.map((item) => item._id);
    const bookings = await populateBooking(
      Booking.find({ listing: { $in: ids } }),
    ).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Unable to load listing bookings" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const {
      listingId,
      checkIn,
      checkOut,
      guests,
      paymentMethod = "pay_at_property",
    } = req.body;
    if (!mongoose.isValidObjectId(listingId))
      return res.status(400).json({ message: "Please select a valid listing" });
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (
      !checkIn ||
      !checkOut ||
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res
        .status(400)
        .json({ message: "Check-out must be after a valid check-in date" });
    }
    if (start < new Date(new Date().setHours(0, 0, 0, 0)))
      return res
        .status(400)
        .json({ message: "Check-in cannot be in the past" });
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (String(listing.host) === String(req.user.id))
      return res
        .status(403)
        .json({ message: "You cannot book your own listing" });
    const guestCount = Number(guests);
    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > listing.maxGuests
    )
      return res
        .status(400)
        .json({
          message: `Guest count must be between 1 and ${listing.maxGuests}`,
        });
    if (
      !["pay_at_property", "card", "upi", "netbanking"].includes(paymentMethod)
    )
      return res.status(400).json({ message: "Invalid payment method" });
    const conflict = await Booking.findOne({
      listing: listingId,
      status: { $in: ["pending", "confirmed"] },
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });
    if (conflict)
      return res
        .status(409)
        .json({ message: "Selected dates are already booked" });
    const nights = Math.ceil((end - start) / 86400000);
    const booking = await Booking.create({
      listing: listingId,
      guest: req.user.id,
      checkIn: start,
      checkOut: end,
      guests: guestCount,
      totalPrice: nights * listing.pricePerNight,
      paymentMethod,
      paymentStatus: paymentMethod === "pay_at_property" ? "unpaid" : "pending",
    });
    res.status(201).json(await populateBooking(Booking.findById(booking._id)));
  } catch (err) {
    res.status(500).json({ message: err.message || "Booking failed" });
  }
});

router.patch("/:id/cancel", auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      guest: req.user.id,
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status === "cancelled")
      return res.status(400).json({ message: "Booking is already cancelled" });
    if (booking.status === "completed")
      return res
        .status(400)
        .json({ message: "Completed bookings cannot be cancelled" });
    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();
    res.json({ message: "Booking cancelled", booking });
  } catch (err) {
    res.status(500).json({ message: "Unable to cancel booking" });
  }
});

router.patch("/:id/status", auth, requireHost, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["confirmed", "cancelled", "completed"].includes(status))
      return res.status(400).json({ message: "Invalid booking status" });
    const booking = await Booking.findById(req.params.id).populate(
      "listing",
      "host",
    );
    if (!booking || String(booking.listing.host) !== String(req.user.id))
      return res
        .status(404)
        .json({ message: "Booking not found for your listings" });
    if (booking.status === "cancelled" || booking.status === "completed")
      return res
        .status(400)
        .json({ message: "This booking can no longer be changed" });
    booking.status = status;
    if (status === "cancelled") booking.cancelledAt = new Date();
    await booking.save();
    res.json({ message: `Booking ${status}`, booking });
  } catch (err) {
    res.status(500).json({ message: "Unable to update booking" });
  }
});

module.exports = router;
