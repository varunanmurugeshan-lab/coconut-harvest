require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'secret123',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: { maxAge: 86400000 }
}));

app.use('/api/auth',        require('./routes/auth'));
app.use('/api/farmers',     require('./routes/farmers'));
app.use('/api/workers',     require('./routes/workers'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/logs',        require('./routes/logs'));
app.use('/api/payments',    require('./routes/payments'));
app.use('/api/settings',    require('./routes/settings'));
app.use('/api/wages',       require('./routes/wages'));
app.use('/api/reports',     require('./routes/reports'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function seedOwner() {
  const User = require('./models/User');
  const Setting = require('./models/Setting');
  const existing = await User.findOne({ role: 'owner' });
  if (!existing) {
    const hash = await bcrypt.hash('owner123', 10);
    await User.create({ username: 'owner', password: hash, name: 'Owner', role: 'owner' });
    console.log('Owner seeded: owner / owner123');
  } else {
    const isHashed = existing.password && existing.password.startsWith('$2');
    if (!isHashed) {
      existing.password = await bcrypt.hash('owner123', 10);
      await User.updateOne({ _id: existing._id }, { password: existing.password });
      console.log('Owner password fixed.');
    } else {
      console.log('Owner OK.');
    }
  }
  const rate = await Setting.findOne({ key: 'ratePerTree' });
  if (!rate) await Setting.create({ key: 'ratePerTree', value: 15 });
}

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedOwner();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log('Server: http://localhost:' + PORT));
  })
  .catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });
