// src/routes/deviceToken.routes.js
const router = require('express').Router();
const { registerToken, deregisterToken } = require('../controllers/deviceToken.controller');
const { authenticate } = require('../middleware/authenticate');

router.post('/',   authenticate, registerToken);
router.delete('/', authenticate, deregisterToken);

module.exports = router;
