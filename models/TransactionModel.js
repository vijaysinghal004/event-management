const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  membershipNumber: String,
  amount: Number,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Transaction", transactionSchema);
