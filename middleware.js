const Listing = require("./model/listing");
const Review = require("./model/review");
const { listingSchema, reviewSchema ,loginSchema,signupSchema} = require("./schemajoi");

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;

    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    if (!res.locals.currUser || !listing.owner ||
        !listing.owner.equals(res.locals.currUser._id)) {

        req.flash("error", "You are not the owner of this listing!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        if (req.method === "GET") {
            req.session.redirectUrl = req.originalUrl;
        }
        
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }

    next();
};


module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;

    let review = await Review.findById(reviewId);
    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    if (!review || !listing.reviews.some(r => r.equals(reviewId))) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

    let currUser = res.locals.currUser;

    let isAuthor = review.author?.equals(currUser._id);
    let isOwner = listing.owner?.equals(currUser._id);

    if (!isAuthor && !isOwner) {
        req.flash("error", "You don't have permission to delete this review!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body, {
        abortEarly: false
    });

    if (error) {
        let errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};


module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.validateLogin = (req, res, next) => {
    let { error } = loginSchema.validate(req.body);

    if (error) {
        req.flash("error", error.details[0].message);
        return res.redirect("/login");
    }

    next();
};


module.exports.validateSignup = (req, res, next) => {
    let { error } = signupSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map(el => el.message).join(", ");
        req.flash("error", errMsg);
        return res.redirect("/signup");
    }

    next();
};


module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};