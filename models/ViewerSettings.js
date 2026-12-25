const mongoose = require('mongoose');

const viewerSettingsSchema = new mongoose.Schema(
  {
    backgroundColor: {
      type: String,
      default: '#0f172a',
      match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Invalid hex color format'],
    },
    wireframe: {
      type: Boolean,
      default: false,
    },
    materialColor: {
      type: String,
      default: '#ffffff',
      match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Invalid hex color format'],
    },
    autoRotate: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: 'updatedAt' },
  }
);

module.exports = mongoose.model('ViewerSettings', viewerSettingsSchema);
