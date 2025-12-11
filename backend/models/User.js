const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: {
    type: String,
    enum: ['user', 'partner', 'platform'],
    default: 'user'
  },
  profile: {
    name: String,
    avatar: String,
    subscription: {
      type: String,
      enum: ['free', 'premium', 'partner'],
      default: 'free'
    }
  },
  mindfulness: {
    totalBreathSessions: { type: Number, default: 0 },
    totalBreathSeconds: { type: Number, default: 0 },
    heartwinsEarned: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
