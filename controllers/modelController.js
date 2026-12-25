const path = require('path');
const fs = require('fs');
const Model = require('../models/Model');
const { validateUploadedModelContent, UPLOADS_DIR } = require('../middleware/upload');

const buildFileUrl = (req, filename) => {
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${filename}`;
};

const uploadModel = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No 3D model file provided.' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const validation = validateUploadedModelContent(req.file.path, ext);

    if (!validation.valid) {
      // Remove invalid file immediately
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, message: validation.reason });
    }

    const displayName =
      (req.body.name && req.body.name.trim()) ||
      path.basename(req.file.originalname, ext);

    const fileUrl = buildFileUrl(req, req.file.filename);

    const model = await Model.create({
      name: displayName,
      originalFileName: req.file.originalname,
      fileUrl,
      fileType: ext.replace('.', ''),
      fileSize: req.file.size,
    });

    return res.status(201).json({
      success: true,
      message: '3D model uploaded successfully.',
      data: model,
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const getModels = async (_req, res, next) => {
  try {
    const models = await Model.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: models.length,
      data: models,
    });
  } catch (error) {
    next(error);
  }
};

const deleteModel = async (req, res, next) => {
  try {
    const model = await Model.findById(req.params.id);
    if (!model) {
      return res.status(404).json({ success: false, message: 'Model not found.' });
    }

    const filename = path.basename(model.fileUrl);
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Model.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Model deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadModel,
  getModels,
  deleteModel,
};
