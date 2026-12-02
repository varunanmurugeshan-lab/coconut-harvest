const router = require('express').Router();
const CuttingLog = require('../models/CuttingLog');
const Payment = require('../models/Payment');
const Setting = require('../models/Setting');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated, isOwner);

router.get('/', async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = {};
    if (from && to) filter.date = { $gte: from, $lte: to };
    const s = await Setting.findOne({ key: 'ratePerTree' });
    const rate = s ? s.value : 15;
    const logs = await CuttingLog.find(filter).sort({ date: -1 });
    const payments = await Payment.find(from && to ? { date: { $gte: from, $lte: to } } : {});
    const workers = await User.find({ role:'worker' }).select('name username');
    const farmers = await Farmer.find().select('name village');
    const wMap = {}; workers.forEach(w => wMap[w._id.toString()] = w);
    const fMap = {}; farmers.forEach(f => fMap[f._id.toString()] = f);
    const detail = logs.map(l => ({
      date: l.date,
      worker: wMap[l.workerId.toString()]?.name || wMap[l.workerId.toString()]?.username || '?',
      farmer: fMap[l.farmerId.toString()]?.name || '?',
      treesCut: l.treesCut
    }));
    const totalCut = logs.reduce((s,l)=>s+l.treesCut,0);
    const totalEarnings = totalCut * rate;
    const totalPaid = payments.reduce((s,p)=>s+p.amount,0);
    res.json({ detail, totalCut, totalEarnings, totalPaid, balance: totalEarnings-totalPaid, rate });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
