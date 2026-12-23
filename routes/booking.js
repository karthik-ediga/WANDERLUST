const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, validateBooking } = require("../middleware");
const bookingController = require("../controllers/bookings");

router.post(
  "/listings/:id/bookings",
  isLoggedIn,
  validateBooking,
  wrapAsync(bookingController.create)
);
router.get("/bookings", isLoggedIn, wrapAsync(bookingController.index));
router.post(
  "/bookings/:bookingId/cancel",
  isLoggedIn,
  wrapAsync(bookingController.cancel)
);

module.exports = router;
