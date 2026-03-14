const router = require('express').Router();
router.use('/auth',          require('./auth.routes'));
router.use('/users',         require('./user.routes'));
router.use('/posts',         require('./post.routes'));
router.use('/offers',        require('./offer.routes'));
router.use('/preferences',   require('./preference.routes'));
router.use('/device-tokens', require('./deviceToken.routes'));
module.exports = router;
