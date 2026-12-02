const router = require('express').Router();
const User = require('../models/User');
const CuttingLog = require('../models/CuttingLog');
const Payment = require('../models/Payment');
const Setting = require('../models/Setting');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated);

async function getRate() {
  const s = await Setting.findOne({ key: 'ratePerTree' });
  return s ? s.value : 15;
}

router.get('/', isOwner, async (req, res) => {
  try {
    const rate = await getRate();
    const workers = await User.find({ role: 'worker' }).select('-password');
    const logs = await CuttingLog.find();
    const payments = await Payment.find();
    const result = workers.map(w => {
      const wid = w._id.toString();
      const totalCut = logs.filter(l => l.workerId.toString()===wid).reduce((s,l)=>s+l.treesCut,0);
      const earnings = totalCut * rate;
      const totalPaid = payments.filter(p=>p.workerId.toString()===wid).reduce((s,p)=>s+p.amount,0);
      return { workerId: wid, name: w.name, username: w.username, totalCut, earnings, totalPaid, balance: earnings-totalPaid, rate };
    });
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', async (req, res) => {
  try {
    const rate = await getRate();
    const wid = req.session.userId;
    const logs = await CuttingLog.find({ workerId: wid });
    const payments = await Payment.find({ workerId: wid });
    const totalCut = logs.reduce((s,l)=>s+l.treesCut,0);
    const earnings = totalCut * rate;
    const totalPaid = payments.reduce((s,p)=>s+p.amount,0);
    res.json({ totalCut, earnings, totalPaid, balance: earnings-totalPaid, rate });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
