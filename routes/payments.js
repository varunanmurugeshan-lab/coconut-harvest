const router = require('express').Router();
const Payment = require('../models/Payment');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated, isOwner);

router.get('/', async (req, res) => {
  try {
    res.json(await Payment.find().populate('workerId','name username').sort({ date: -1 }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', async (req, res) => {
  try { res.status(201).json(await Payment.create(req.body)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', async (req, res) => {
  try { await Payment.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
