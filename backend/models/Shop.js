const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema({
  product: String,
  quantity: Number,
  arrival: Date,
  costPrice: Number,
  minStock: { type: Number, default: 10 },
  expiryDate: Date,
});

const shopSchema = new mongoose.Schema({
  name: String,
  address: String,
  status: String,
  stock: [stockSchema],
});
module.exports = mongoose.model("Shop", shopSchema);
