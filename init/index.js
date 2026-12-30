const mongoose=require("mongoose");
const sampleListings = require("./data");
const Listing = require("../model/listing");


main().then(()=>{
    console.log("Connected to MongoDB")
}).catch((err)=>{
    console.log(err);
})


async function main(){
    await mongoose.connect('mongodb://127.0.0.1:27017/Voyago');
}
async function initDB(){
    await Listing.deleteMany({});
    const newdata=sampleListings.map((obj)=> ({...obj,owner:"6b34fdbc7f8805f1c89b47d4"}))
    await Listing.insertMany(newdata);
    console.log("Data initialized")
}

initDB();