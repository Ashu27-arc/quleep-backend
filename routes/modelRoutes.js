const express = require('express');
const { upload } = require('../middleware/upload');
const { uploadModel, getModels, deleteModel } = require('../controllers/modelController');

const router = express.Router();

router.post('/upload', upload.single('model'), uploadModel);
router.get('/', getModels);
router.delete('/:id', deleteModel);

module.exports = router;
