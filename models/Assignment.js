const mongoose = require('mongoose');
const s = new mongoose.Schema({
  farmerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  workerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate:     { type: String, required: true },
  treesAssigned: { type: Number, default: 0 },
  ratePerTree:   { type: Number, default: 15 },
  status:        { type: String, enum: ['active','inactive'], default: 'active' },
  createdAt:     { type: Date, default: Date.now }
});
module.exports = mongoose.model('Assignment', s);
