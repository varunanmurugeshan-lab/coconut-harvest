const router = require('express').Router();
const CuttingLog = require('../models/CuttingLog');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated);

function todayStr() {
  const d = new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.session.role === 'worker') filter.workerId = req.session.userId;
    if (req.query.from && req.query.to) filter.date = { $gte: req.query.from, $lte: req.query.to };
    const logs = await CuttingLog.find(filter).sort({ date: -1 });
    res.json(logs);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    let { assignmentId, farmerId, date, treesCut } = req.body;
    const workerId = req.session.userId;
    const logDate = date || todayStr();

    // Clean up empty strings — treat "" as null
    if (!assignmentId || assignmentId === 'null' || assignmentId === '') assignmentId = null;
    if (!farmerId || farmerId === 'null' || farmerId === '') farmerId = null;

    if (!workerId) return res.status(401).json({ error: 'Not authenticated' });
    if (!treesCut || Number(treesCut) <= 0) return res.status(400).json({ error: 'treesCut must be > 0' });
    if (!farmerId) return res.status(400).json({ error: 'Please select a farmer' });

    // If same worker+assignment+date log exists, add to it
    if (assignmentId) {
      const existing = await CuttingLog.findOne({ workerId, assignmentId, date: logDate });
      if (existing) {
        existing.treesCut += Number(treesCut);
        await existing.save();
        return res.json(existing);
      }
    }

    const log = await CuttingLog.create({
      assignmentId: assignmentId || undefined,
      workerId,
      farmerId,
      date: logDate,
      treesCut: Number(treesCut)
    });
    res.status(201).json(log);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/today-total', isOwner, async (req, res) => {
  try {
    const logs = await CuttingLog.find({ date: todayStr() });
    res.json({ total: logs.reduce((s,l) => s + l.treesCut, 0) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/week-total', isOwner, async (req, res) => {
  try {
    const from = new Date(Date.now() - 7*86400000).toISOString().slice(0,10);
    const logs = await CuttingLog.find({ date: { $gte: from, $lte: todayStr() } });
    res.json({ total: logs.reduce((s,l) => s + l.treesCut, 0), logs });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
