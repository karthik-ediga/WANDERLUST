const Listing=require("./models/listing");
const Review=require("./models/review");
const {listingSchema}=require("./schema.js");
const {bookingSchema}=require("./schema.js");
const expressError=require("./utils/expressError.js");
const {reviewSchema}=require("./schema.js");

module.exports.isLoggedIn=(req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl; 
        req.flash("error","you must be logged..!");
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl; // Store in res.locals
    }
    next();
};

module.exports.isOwner=async(req,res,next) => {
    let {id}=req.params;
    let listing=await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currUser._id)){
        req.flash("error","You don't have permission to edit");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.validateListing=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new expressError(400,errMsg);
    }
    else{
        next();
    }
};

module.exports.validateReview=(req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new expressError(400,errMsg);
    }
    else{
        next();
    }
}; 

module.exports.validateBooking=(req,res,next)=>{
    const {error}=bookingSchema.validate(req.body);
    if(error){
        req.flash("error","Enter valid check-in, check-out, and guest details.");
        return res.redirect(`/listings/${req.params.id}`);
    }
    next();
};

module.exports.isReviewAuthor=async(req,res,next) => {
    let {id,reviewId}=req.params;
    let listing=await Review.findById(reviewId);
    if(!listing.author._id.equals(res.locals.currUser._id)){
        req.flash("error","You are not author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};