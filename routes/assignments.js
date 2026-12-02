const router = require('express').Router();
const Assignment = require('../models/Assignment');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated);

router.get('/', async (req, res) => {
  try {
    const list = await Assignment.find()
      .populate('farmerId', 'name village treeCount')
      .populate('workerId', 'name username')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', isOwner, async (req, res) => {
  try { res.status(201).json(await Assignment.create(req.body)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', isOwner, async (req, res) => {
  try { await Assignment.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
