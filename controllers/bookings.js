const mongoose = require("mongoose");
const Booking = require("../models/booking");
const Listing = require("../models/listing");
const ExpressError = require("../utils/expressError");

const getToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value ? date : null;
};

const redirectWithError = (req, res, path, message) => {
  req.flash("error", message);
  return res.redirect(path);
};

module.exports.create = async (req, res) => {
  const listingPath = `/listings/${req.params.id}`;
  const { checkIn: checkInValue, checkOut: checkOutValue, guests } = req.body.booking;
  const checkIn = parseDateOnly(checkInValue);
  const checkOut = parseDateOnly(checkOutValue);
  const guestCount = Number(guests);

  if (!checkIn || !checkOut || checkInValue < getToday() || checkOut <= checkIn) {
    return redirectWithError(req, res, listingPath, "Choose valid future dates for your stay.");
  }
  if (!Number.isSafeInteger(guestCount) || guestCount < 1) {
    return redirectWithError(req, res, listingPath, "Choose a valid number of guests.");
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return redirectWithError(req, res, "/listings", "This listing is no longer available.");
  }

  const nights = (checkOut.getTime() - checkIn.getTime()) / 86400000;
  let bookingId;

  try {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const listing = await Listing.findById(req.params.id).session(session);
        if (!listing) {
          throw new ExpressError(404, "This listing is no longer available.");
        }
        if (listing.owner && listing.owner.equals(req.user._id)) {
          throw new ExpressError(400, "You cannot book your own listing.");
        }
        if (guestCount > (listing.maxGuests || 5)) {
          throw new ExpressError(400, `This stay allows up to ${listing.maxGuests || 5} guests.`);
        }

        await Listing.updateOne(
          { _id: listing._id },
          { $inc: { bookingRevision: 1 } },
          { session }
        );

        const conflict = await Booking.exists({
          listing: listing._id,
          status: "confirmed",
          checkIn: { $lt: checkOut },
          checkOut: { $gt: checkIn },
        }).session(session);
        if (conflict) {
          throw new ExpressError(409, "Those dates are already booked. Please choose another stay period.");
        }

        const subtotal = listing.price * nights;
        const serviceFee = Math.round(subtotal * 0.08);
        const taxes = Math.round(subtotal * 0.18);
        const booking = new Booking({
          listing: listing._id,
          guest: req.user._id,
          checkIn,
          checkOut,
          guests: guestCount,
          nights,
          pricePerNight: listing.price,
          subtotal,
          serviceFee,
          taxes,
          total: subtotal + serviceFee + taxes,
          status: "confirmed",
        });
        await booking.save({ session });
        bookingId = booking._id;
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error instanceof ExpressError) {
      return redirectWithError(req, res, listingPath, error.message);
    }
    throw error;
  }

  if (!bookingId) {
    throw new ExpressError(500, "The booking could not be completed.");
  }
  req.flash("success", "Your stay is confirmed. No payment was collected.");
  return res.redirect("/bookings");
};

module.exports.index = async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate("listing")
    .sort({ createdAt: -1 });
  res.render("bookings/index", { bookings });
};

module.exports.cancel = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.bookingId)) {
    return redirectWithError(req, res, "/bookings", "Booking not found.");
  }

  const booking = await Booking.findOne({
    _id: req.params.bookingId,
    guest: req.user._id,
  });
  if (!booking) {
    return redirectWithError(req, res, "/bookings", "Booking not found.");
  }
  if (booking.status !== "confirmed") {
    return redirectWithError(req, res, "/bookings", "This booking is already cancelled.");
  }
  if (booking.checkIn <= parseDateOnly(getToday())) {
    return redirectWithError(req, res, "/bookings", "Bookings can only be cancelled before check-in.");
  }

  booking.status = "cancelled";
  await booking.save();
  req.flash("success", "Your booking has been cancelled.");
  return res.redirect("/bookings");
};
