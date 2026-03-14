const router = require('express').Router();
const { getPreferences, upsertPreferences } = require('../controllers/preference.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

// Only traders can set preferences
router.get('/', authenticate, authorize('trader'), getPreferences);
router.put('/', authenticate, authorize('trader'), upsertPreferences);

module.exports = router;
