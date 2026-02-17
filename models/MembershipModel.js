const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema({
  membershipNumber: { type: String, unique: true },
  name: String,
  duration: Number,
  startDate: Date,
  endDate: Date,
  status: String
});

module.exports = mongoose.model("Membership", membershipSchema);
