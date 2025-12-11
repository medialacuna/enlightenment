const express = require('express');
const router = express.Router();

const User = require('../models/User');
const auth = require('../middleware/auth');

// Complete breathing session, award HEARTWINS
router.post('/complete', auth, async (req, res) => {
  try {
    const { durationSec } = req.body;
    const actualDuration = typeof durationSec === 'number' ? durationSec : 90;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.mindfulness) {
      user.mindfulness = {
        totalBreathSessions: 0,
        totalBreathSeconds: 0,
        heartwinsEarned: 0
      };
    }

    const baseSessionSeconds = 90; // 1.5 minutes
    const baseRewardPerSession = 1; // 1 HEARTWINS
    const ratio = Math.min(actualDuration / baseSessionSeconds, 1);
    const tokensAwarded = baseRewardPerSession * ratio;

    user.mindfulness.totalBreathSessions += 1;
    user.mindfulness.totalBreathSeconds += actualDuration;
    user.mindfulness.heartwinsEarned += tokensAwarded;

    await user.save();

    res.json({
      message: 'Breath session recorded',
      durationSec: actualDuration,
      tokensAwarded,
      totalTokens: user.mindfulness.heartwinsEarned,
      stats: user.mindfulness
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
