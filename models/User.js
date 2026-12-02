const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const s = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  name:     { type: String, default: '' },
  phone:    { type: String, default: '' },
  role:     { type: String, enum: ['owner','worker'], default: 'worker' },
  createdAt:{ type: Date, default: Date.now }
});
s.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};
module.exports = mongoose.model('User', s);
