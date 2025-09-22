require("dotenv").config();

const mongoose = require("mongoose");

const connectDb = async () => {
  try {
    const url = process.env.MONGO_URL;
    await mongoose.connect(url, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("mongodb connected");
  } catch (err) {
    console.error(err, "error");
  }
};
module.exports = connectDb;
