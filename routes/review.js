const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/WrapAsync")
const ExpressError = require("../utils/ExpressError")
const Review = require("../model/review.js");
const Listing = require("../model/listing");
const { isLoggedIn, isReviewAuthor, validateReview } = require("../middleware.js");



//Add Review
router.post("/", validateReview, isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    const newReview = new Review(req.body.review);
    newReview.author=req.user._id;

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
     req.flash("success","Review has been succesfully added");
    res.redirect(`/listings/${id}`);
}));


//Delete Review
router.delete("/:reviewId", isLoggedIn,isReviewAuthor, wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, {
        $pull: { reviews: reviewId }
    });

    await Review.findByIdAndDelete(reviewId);
    req.flash("error","Review has been deleted!");

    res.redirect(`/listings/${id}`);
}));

module.exports = router;