const mongoose = require('mongoose');
const s = new mongoose.Schema({
  key:   { type: String, unique: true, required: true },
  value: { type: mongoose.Schema.Types.Mixed }
});
module.exports = mongoose.model('Setting', s);
