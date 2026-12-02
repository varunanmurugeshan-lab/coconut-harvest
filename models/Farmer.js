const mongoose = require('mongoose');
const s = new mongoose.Schema({
  name:      { type: String, required: true },
  village:   { type: String, default: '' },
  treeCount: { type: Number, default: 0 },
  nickname:  { type: String, default: '' },
  notes:     { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Farmer', s);
