const ViewerSettings = require('../models/ViewerSettings');

const getSettings = async (_req, res, next) => {
  try {
    let settings = await ViewerSettings.findOne().sort({ updatedAt: -1 });
    if (!settings) {
      settings = await ViewerSettings.create({});
    }
    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

const saveSettings = async (req, res, next) => {
  try {
    const { backgroundColor, wireframe, materialColor, autoRotate } = req.body;

    let settings = await ViewerSettings.findOne().sort({ updatedAt: -1 });
    if (!settings) {
      settings = new ViewerSettings({});
    }

    if (backgroundColor !== undefined) settings.backgroundColor = backgroundColor;
    if (wireframe !== undefined) settings.wireframe = Boolean(wireframe);
    if (materialColor !== undefined) settings.materialColor = materialColor;
    if (autoRotate !== undefined) settings.autoRotate = Boolean(autoRotate);

    await settings.save();

    return res.status(200).json({
      success: true,
      message: 'Viewer settings saved.',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  saveSettings,
};
