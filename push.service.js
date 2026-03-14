const router = require('express').Router();
const { getPosts, getPostById, createPost, approvePost, rejectPost } = require('../controllers/post.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { upload } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/security/rateLimiter');

router.get('/',              authenticate,                             getPosts);
router.get('/:id',           authenticate,                             getPostById);
router.post('/',             authenticate, authorize('supplier', 'trader'), uploadLimiter, upload.array('photos', 5), createPost);
router.patch('/:id/approve', authenticate, authorize('trader','admin'), approvePost);
router.patch('/:id/reject',  authenticate, authorize('trader','admin'), rejectPost);

module.exports = router;
