const mongoose = require("mongoose");
const feedbackSchema = new mongoose.Schema({
  shopName: String,
  shopAddress: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  submittedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Feedback", feedbackSchema);
