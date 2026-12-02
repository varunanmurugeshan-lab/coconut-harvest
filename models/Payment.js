const mongoose = require('mongoose');
const s = new mongoose.Schema({
  workerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:    { type: Number, required: true },
  date:      { type: String, required: true },
  note:      { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Payment', s);
