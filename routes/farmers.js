const router = require('express').Router();
const Farmer = require('../models/Farmer');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated);

router.get('/', async (req, res) => {
  try { res.json(await Farmer.find().sort({ name: 1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', isOwner, async (req, res) => {
  try { res.status(201).json(await Farmer.create(req.body)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', isOwner, async (req, res) => {
  try { res.json(await Farmer.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', isOwner, async (req, res) => {
  try { await Farmer.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
