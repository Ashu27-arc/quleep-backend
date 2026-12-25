const express = require('express');
const { getSettings, saveSettings } = require('../controllers/settingsController');

const router = express.Router();

router.get('/', getSettings);
router.post('/', saveSettings);

module.exports = router;
