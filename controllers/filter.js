const Listing = require("../models/listing");

module.exports.filter = async (req, res) => {
  const { category } = req.query;
  const listings = await Listing.find({ category });
  res.render("listings/filter", {
    listings,
    activeCategory: category || "All",
    searchQuery: null,
  });
};
