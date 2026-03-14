const router = require('express').Router();
const { register, login, me } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/authenticate');
const { validateRegister, validateLogin } = require('../middleware/validators/auth.validator');
const { authLimiter } = require('../middleware/security/rateLimiter');

router.post('/register', validateRegister, register);
router.post('/login',    authLimiter, validateLogin, login);  // brute force protection
router.get('/me',        authenticate, me);

module.exports = router;
