const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { User } = require('../models');
const { auditLogin, audit, AUDIT_EVENTS } = require('../monitoring/audit');

async function register(req, res, next) {
  try {
    const { email, password, role, companyName, country } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash, role, companyName, country });
    audit(AUDIT_EVENTS.USER_REGISTERED, { req, resourceId: user.id, resourceType: 'user', meta: { role } });
    res.status(201).json({ message: 'Account created. Awaiting admin activation.', userId: user.id });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      auditLogin(req, false);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (!user.isActive) {
      auditLogin(req, false, user.id);
      return res.status(403).json({ error: 'Account not yet activated' });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    auditLogin(req, true, user.id);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, companyName: user.companyName } });
  } catch (err) { next(err); }
}

async function me(req, res) {
  const { id, email, role, companyName, country, linkedTraderId } = req.user;
  res.json({ id, email, role, companyName, country, linkedTraderId });
}

module.exports = { register, login, me };
