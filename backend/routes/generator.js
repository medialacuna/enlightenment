const express = require('express');
const router = express.Router();

// Placeholder route for generator-related configs (sutras, presets etc.)
router.get('/sutras', (req, res) => {
  res.json({
    chakras: [
      'muladhara',
      'svadhishthana',
      'manipura',
      'anahata',
      'vishuddha',
      'ajna',
      'sahasrara'
    ]
  });
});

module.exports = router;
