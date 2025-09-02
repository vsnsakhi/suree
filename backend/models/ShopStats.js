const mongoose = require("mongoose");

const statsSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  product: { type: String, required: true },
  sold: { type: Number, required: true },
  wasted: { type: Number, required: true },
  costPrice: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ShopStats", statsSchema);
