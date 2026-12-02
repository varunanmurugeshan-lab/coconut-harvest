const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const { isAuthenticated, isOwner } = require('../middleware/auth');
router.use(isAuthenticated, isOwner);

router.get('/', async (req, res) => {
  try { res.json(await User.find({ role: 'worker' }).select('-password').sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/', async (req, res) => {
  try {
    const { username, password, name, phone } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ error: 'Username already taken' });
    const hash = await bcrypt.hash(password, 10);
    const w = await User.create({ username, password: hash, name: name||'', phone: phone||'', role: 'worker' });
    res.status(201).json({ _id: w._id, username: w.username, name: w.name, phone: w.phone, createdAt: w.createdAt });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/:id', async (req, res) => {
  try {
    const { name, phone, password } = req.body;
    const upd = { name, phone };
    if (password) upd.password = await bcrypt.hash(password, 10);
    res.json(await User.findByIdAndUpdate(req.params.id, upd, { new: true }).select('-password'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/:id', async (req, res) => {
  try {
    const active = await Assignment.findOne({ workerId: req.params.id, status: 'active' });
    if (active) return res.status(400).json({ error: 'Worker has active assignments. Remove them first.' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
module.exports = router;
