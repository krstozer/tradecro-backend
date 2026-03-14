const router = require('express').Router();
const { getUsers, getUserById, linkSupplierToTrader } = require('../controllers/user.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.get('/',                      authenticate, authorize('admin'), getUsers);
router.get('/:id',                   authenticate, getUserById);
router.post('/link-supplier-trader', authenticate, authorize('admin', 'trader'), linkSupplierToTrader);

module.exports = router;
