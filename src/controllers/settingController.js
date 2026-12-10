const Setting = require('../models/settingModel');

// @desc    Get website settings
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    
    // Create default settings if none exist
    if (!settings) {
      settings = await Setting.create({});
    }

    res.status(200).json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch settings', error: error.message });
  }
};

// @desc    Update website settings
// @route   PUT /api/settings
// @access  Private/Admin
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    if (settings) {
      // Update existing. Text fields keep their old value when sent empty;
      // the optional trust/booking fields may be cleared on purpose.
      const keepIfEmpty = ['officeLocation', 'phoneNumber', 'contactPerson', 'emailAddress', 'workingHours'];
      keepIfEmpty.forEach((key) => {
        if (req.body[key]) settings[key] = req.body[key];
      });

      const optional = [
        'whatsappNumber', 'foundedYear', 'licenceNumber', 'licenceAuthority',
        'reviewRating', 'reviewCount', 'reviewSource', 'replyPromise', 'depositPercent'
      ];
      optional.forEach((key) => {
        if (req.body[key] === undefined) return;
        settings[key] = req.body[key] === '' ? undefined : req.body[key];
      });

      const updatedSettings = await settings.save();
      res.status(200).json(updatedSettings);
    } else {
      // Create if it doesn't exist
      const newSettings = await Setting.create(req.body);
      res.status(201).json(newSettings);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to update settings', error: error.message });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
