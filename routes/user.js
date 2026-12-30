const express = require("express");
const router = express.Router();
const User = require("../model/user");
const wrapAsync = require("../utils/WrapAsync");
const passport = require("passport");
const { saveRedirectUrl, validateSignup, validateLogin } = require("../middleware.js");


// Signup GET
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// Signup POST
router.post(
    "/signup",
    saveRedirectUrl,
    validateSignup,
    wrapAsync(async (req, res, next) => {
        try {
            let { username, email, password } = req.body;

            const newUser = new User({ email, username });

            const registeredUser = await User.register(
                newUser,
                password
            );

            // Automatically login after signup
            req.login(registeredUser, (err) => {
                if (err) {
                    return next(err);
                }

                req.flash("success", "Welcome to Voyago!");

                const redirectUrl =
                    res.locals.redirectUrl || "/listings";

                res.redirect(redirectUrl);
            });

        } catch (err) {
            req.flash("error", err.message);
            res.redirect("/signup");
        }
    })
);

// Login GET
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

// Login POST
router.post(
    "/login",
    saveRedirectUrl,
    validateLogin,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    (req, res) => {
        req.flash("success", "Welcome Back to Voyago!");

        const redirectUrl =
            res.locals.redirectUrl || "/listings";

        res.redirect(redirectUrl);
    }
);

// Logout POST
router.post("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.flash("success", "Successfully Logged Out");
        res.redirect("/listings");
    });
});

module.exports = router;