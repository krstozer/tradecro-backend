const { Feedback, Post } = require('../models');
const push = require('../services/push.service');
const { auditFeedback } = require('../monitoring/audit');

async function sendFeedback(req, res, next) {
  try {
    const { type, message } = req.body;
    const post = await Post.findByPk(req.params.postId);
    if (!post || post.status !== 'approved')
      return res.status(404).json({ error: 'Post not found or not active' });
    const feedback = await Feedback.create({
      postId: post.id, traderId: req.user.id, type, message,
    });
    push.pushNewFeedback(post, type).catch(() => {});
    auditFeedback(req, feedback.id, post.id);
    res.status(201).json({ message: 'Feedback sent.', feedbackId: feedback.id });
  } catch (err) { next(err); }
}

module.exports = { sendFeedback };
