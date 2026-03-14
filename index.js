const { Post, User } = require('../models');
const { uploadToS3 } = require('../services/storage.service');
const { findMatchingTraders } = require('../services/matching.service');
const { notifyMatchedTraders } = require('../services/notification.service');
const push         = require('../services/push.service');
const emailService = require('../services/email/emailService');
const { auditPostAction, AUDIT_EVENTS } = require('../monitoring/audit');

async function getPosts(req, res, next) {
  try {
    const { type, material, country } = req.query;
    const where = { status: 'approved' };
    if (type)     where.type = type;
    if (material) where.material = material;
    if (country)  where.country = country;
    const posts = await Post.findAll({
      where,
      attributes: { exclude: ['supplierId'] },
      order: [['createdAt', 'DESC']],
    });
    res.json(posts);
  } catch (err) { next(err); }
}

async function getPostById(req, res, next) {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (req.user.role === 'trader') {
      const isLinked = await User.findOne({ where: { id: post.supplierId, linkedTraderId: req.user.id } });
      if (isLinked) {
        const supplier = await User.findByPk(post.supplierId, { attributes: ['id', 'companyName', 'country'] });
        return res.json({ ...post.toJSON(), supplier });
      }
    }
    const { supplierId, ...safePost } = post.toJSON();
    res.json(safePost);
  } catch (err) { next(err); }
}

async function createPost(req, res, next) {
  try {
    const { type, material, quantity, unit, country, description } = req.body;
    const photoUrls = [];
    for (const file of (req.files || [])) {
      const url = await uploadToS3(file);
      photoUrls.push(url);
    }

    const isTrader = req.user.role === 'trader';

    const post = await Post.create({
      type, material, quantity, unit, country, description,
      photos: photoUrls,
      // Trader is the author directly; supplier posts track the supplier's id
      supplierId:  isTrader ? null : req.user.id,
      authorRole:  req.user.role,
      // Trader posts go live immediately; supplier posts need linked trader approval
      status: isTrader ? 'approved' : 'pending',
    });

    const message = isTrader
      ? 'Post published successfully.'
      : 'Post submitted for trader approval.';

    res.status(201).json({ message, postId: post.id });
    auditPostAction(AUDIT_EVENTS.POST_CREATED, req, post.id);
  } catch (err) { next(err); }
}

async function approvePost(req, res, next) {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const isLinked = await User.findOne({ where: { id: post.supplierId, linkedTraderId: req.user.id } });
    if (!isLinked && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized to approve this post' });
    await post.update({ status: 'approved' });
    auditPostAction(AUDIT_EVENTS.POST_APPROVED, req, post.id);

    // Non-blocking: run matching + notify matched traders + notify supplier
    Promise.all([
      findMatchingTraders(post)
        .then(async (matches) => {
          await notifyMatchedTraders(matches, post);
          await push.pushNewMatch(matches.map(m => m.trader.id), post);
        }),
      push.pushPostApproved(post),
      post.supplierId
        ? User.findByPk(post.supplierId).then(supplier =>
            supplier ? emailService.sendPostApproved({ supplier, post }) : null
          )
        : Promise.resolve(),
    ]).catch(err => logger.error('Post approval notification error', { error: err.message }));

    res.json({ message: 'Post approved and published.' });
  } catch (err) { next(err); }
}

async function rejectPost(req, res, next) {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    await post.update({ status: 'rejected' });
    auditPostAction(AUDIT_EVENTS.POST_REJECTED, req, post.id);
    if (post.supplierId) {
      User.findByPk(post.supplierId).then(supplier => {
        if (supplier) {
          push.pushPostRejected(post).catch(() => {});
          emailService.sendPostRejected({ supplier, post }).catch(() => {});
        }
      });
    }
    res.json({ message: 'Post rejected.' });
  } catch (err) { next(err); }
}

module.exports = { getPosts, getPostById, createPost, approvePost, rejectPost };
