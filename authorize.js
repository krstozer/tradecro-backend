const { User } = require('../models');
const push         = require('../services/push.service');
const emailService = require('../services/email/emailService');

async function getUsers(req, res, next) {
  try {
    const users = await User.findAll({ attributes: { exclude: ['passwordHash'] } });
    res.json(users);
  } catch (err) { next(err); }
}

async function getUserById(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['passwordHash'] } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
}

async function linkSupplierToTrader(req, res, next) {
  try {
    const { supplierId, traderId } = req.body;
    const supplier = await User.findByPk(supplierId);
    const trader   = await User.findByPk(traderId);
    if (!supplier || supplier.role !== 'supplier') return res.status(400).json({ error: 'Invalid supplier' });
    if (!trader   || trader.role   !== 'trader')   return res.status(400).json({ error: 'Invalid trader' });
    await supplier.update({ linkedTraderId: traderId, isActive: true });

    // Notify trader + welcome supplier (all non-blocking)
    Promise.all([
      push.pushSupplierLinked(traderId, supplier).catch(() => {}),
      emailService.sendSupplierLinked({ trader, supplier }).catch(() => {}),
      emailService.sendWelcome({ user: supplier }).catch(() => {}),
    ]).catch(() => {});

    res.json({ message: 'Supplier linked to trader and activated.' });
  } catch (err) { next(err); }
}

module.exports = { getUsers, getUserById, linkSupplierToTrader };
