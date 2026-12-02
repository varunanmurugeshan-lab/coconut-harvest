const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    const user = await User.findOne({ username: username.trim() });
    if (!user) return res.status(401).json({ error: 'Invalid username or password' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid username or password' });
    req.session.userId   = user._id.toString();
    req.session.role     = user.role;
    req.session.username = user.username;
    req.session.save(err => {
      if (err) return res.status(500).json({ error: 'Session error' });
      res.json({ role: user.role, username: user.username, name: user.name, userId: user._id.toString() });
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.clearCookie('connect.sid').json({ ok: true }));
});

router.get('/me', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');
    if (!user) return res.status(401).json({ error: 'User not found' });
    res.json({ role: user.role, username: user.username, name: user.name, userId: user._id.toString() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
