const router = require('express').Router();
const { sendFeedback } = require('../controllers/offer.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.post('/:postId/feedback', authenticate, authorize('trader'), sendFeedback);

module.exports = router;
