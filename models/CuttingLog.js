const mongoose = require('mongoose');
const s = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', default: null },
  workerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', default: null },
  date:         { type: String, required: true },
  treesCut:     { type: Number, default: 0 },
  createdAt:    { type: Date, default: Date.now }
});
module.exports = mongoose.model('CuttingLog', s);
