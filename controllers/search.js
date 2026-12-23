const Listing = require("../models/listing");

module.exports.search = async (req, res) => {
  const { dest } = req.query;
  const query = (dest || "").trim();
  if (!query) {
    return res.redirect("/listings");
  }
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");
  const listings = await Listing.find({
    $or: [
      { title: regex },
      { location: regex },
      { country: regex },
      { category: regex },
    ],
  });
  return res.render("listings/filter", {
    listings,
    activeCategory: null,
    searchQuery: query,
  });
};
