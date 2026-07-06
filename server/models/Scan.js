const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  id: String,
  name: String,
  metadata: {
    age: Number,
    gender: String,
    ethnicity: String,
  },
  socials: {
    instagram: String,
    facebook: String,
    linkedin: String,
    news: String,
  },
  confidence: Number,
  timestamp: Date,
});

const scanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  scanId: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  matches: [matchSchema],
});

module.exports = mongoose.model('Scan', scanSchema);
