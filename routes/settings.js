const router = require('express').Router();
const Setting = require('../models/Setting');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated);

router.get('/rate', async (req, res) => {
  try {
    const s = await Setting.findOne({ key: 'ratePerTree' });
    res.json({ ratePerTree: s ? s.value : 15 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/rate', isOwner, async (req, res) => {
  try {
    await Setting.findOneAndUpdate({ key: 'ratePerTree' }, { value: req.body.ratePerTree }, { upsert: true });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
