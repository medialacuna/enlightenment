const express = require('express');
const crypto = require('crypto');
const Partner = require('../models/Partner');
const auth = require('../middleware/auth');

const router = express.Router();

// Create partner & API key
router.post('/create', auth, async (req, res) => {
  try {
    const { name } = req.body;
    const apiKey = crypto.randomBytes(24).toString('hex');

    const partner = new Partner({
      owner: req.user.userId,
      name,
      apiKey
    });

    await partner.save();

    res.json({ apiKey, partner });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// List partners for current user
router.get('/', auth, async (req, res) => {
  try {
    const partners = await Partner.find({ owner: req.user.userId });
    res.json({ partners });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
