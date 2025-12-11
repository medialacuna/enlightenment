const mongoose = require('mongoose');

const lifeTrackerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  categories: [{
    name: {
      type: String,
      enum: [
        'семья', 'здоровье', 'питание', 'финансы',
        'творчество', 'развитие', 'цели', 'отношения',
        'карьера', 'духовность', 'отдых', 'спорт'
      ],
      required: true
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    target: { type: Number, default: 100 },
    color: { type: String, default: '#4CAF50' },
    tasks: [{
      description: String,
      completed: { type: Boolean, default: false },
      createdAt: { type: Date, default: Date.now }
    }]
  }],
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LifeTracker', lifeTrackerSchema);
