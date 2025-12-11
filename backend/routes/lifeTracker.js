const express = require('express');
const router = express.Router();
const LifeTracker = require('../models/LifeTracker');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let tracker = await LifeTracker.findOne({ userId: req.user.userId });
    if (!tracker) {
      return res.json({ categories: [] });
    }
    res.json(tracker);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { categories } = req.body;
    let tracker = await LifeTracker.findOne({ userId: req.user.userId });

    if (!tracker) {
      tracker = new LifeTracker({
        userId: req.user.userId,
        categories
      });
    } else {
      tracker.categories = categories;
      tracker.lastUpdated = new Date();
    }

    await tracker.save();
    res.json(tracker);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
