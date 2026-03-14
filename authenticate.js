const { TraderPreference } = require('../models');

/**
 * GET /api/v1/preferences
 * Returns the current trader's preferences.
 */
async function getPreferences(req, res, next) {
  try {
    const prefs = await TraderPreference.findOne({ where: { traderId: req.user.id } });
    res.json(prefs || { traderId: req.user.id, materials: [], countries: [] });
  } catch (err) { next(err); }
}

/**
 * PUT /api/v1/preferences
 * Upserts the current trader's preferences.
 * Body: { materials: string[], countries: string[] }
 */
async function upsertPreferences(req, res, next) {
  try {
    const { materials = [], countries = [] } = req.body;

    const [prefs, created] = await TraderPreference.upsert(
      { traderId: req.user.id, materials, countries },
      { returning: true }
    );

    res.status(created ? 201 : 200).json({
      message: 'Preferences saved.',
      preferences: prefs,
    });
  } catch (err) { next(err); }
}

module.exports = { getPreferences, upsertPreferences };
