const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
if(process.env.NODE_ENV!="production"){
    require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError")
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRoute=require("./routes/user.js");
const session = require("express-session");
const MongoStore=require("connect-mongo").default;
const flash = require("connect-flash");

//Configuring Passport-------
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./model/user.js");
//-------------
const dbUrl=process.env.ATLASDB_URL;
async function main() {
    await mongoose.connect(dbUrl);
}

main().then(() => {
    console.log("Connected to MongoDB")
}).catch((err) => {
    console.log(err);
})

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")))


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true
}

app.use(session(sessionOptions));
app.use(flash());


//Configure passport-----
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
//----------

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})
app.get("/", (req, res) => {
    res.redirect("/listings");
});

//ListingRoute
app.use("/listings", listingRouter);

//ReviewRoute
app.use("/listings/:id/reviews", reviewRouter);

//UserRoute
app.use("/",userRoute);


app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went Wrong" } = err;
    res.render("error.ejs", { statusCode, message })
})

app.listen(3000, () => {
    console.log("server is listening to port 3000");
})
