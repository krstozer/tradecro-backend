// src/controllers/deviceToken.controller.js
const { DeviceToken } = require('../models');

/**
 * POST /api/v1/device-tokens
 * Called by the mobile app on launch after requesting notification permission.
 * Upserts the token so a re-install doesn't create duplicates.
 */
async function registerToken(req, res, next) {
  try {
    const { token, platform } = req.body;
    if (!token || !platform) return res.status(400).json({ error: 'token and platform required' });
    if (!['ios', 'android'].includes(platform))
      return res.status(400).json({ error: 'platform must be ios or android' });

    await DeviceToken.upsert({ userId: req.user.id, token, platform, isActive: true });
    res.json({ message: 'Device token registered.' });
  } catch (err) { next(err); }
}

/**
 * DELETE /api/v1/device-tokens
 * Called on logout — deactivates the token so no more pushes are sent.
 */
async function deregisterToken(req, res, next) {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'token required' });
    await DeviceToken.update({ isActive: false }, { where: { token, userId: req.user.id } });
    res.json({ message: 'Device token deregistered.' });
  } catch (err) { next(err); }
}

module.exports = { registerToken, deregisterToken };
