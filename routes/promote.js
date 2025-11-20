// promote.js
const mongoose = require('mongoose');
const User = require('./backend/models/User');

async function promote(id) {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskmanager');
  const u = await User.findById(id);
  if (!u) throw new Error('User not found');
  u.role = 'admin';
  await u.save();
  console.log('Promoted', u.email);
  await mongoose.disconnect();
}

promote(process.argv[2]).catch(err => { console.error(err); process.exit(1); });