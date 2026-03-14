// src/monitoring/audit.js
// Immutable audit trail of all state-changing operations.
// Writes to a separate log file (tradecro-audit-YYYY-MM-DD.log).
// Each entry records: who, what, when, on which resource, from where.

const logger = require('../utils/logger');

// ── Audit event types ─────────────────────────────────────────────────────────
const AUDIT_EVENTS = {
  // Auth
  USER_REGISTERED:        'user.registered',
  USER_LOGIN:             'user.login',
  USER_LOGIN_FAILED:      'user.login_failed',
  USER_LOGOUT:            'user.logout',

  // Account management
  SUPPLIER_LINKED:        'user.supplier_linked',
  USER_ACTIVATED:         'user.activated',

  // Posts
  POST_CREATED:           'post.created',
  POST_APPROVED:          'post.approved',
  POST_REJECTED:          'post.rejected',

  // Feedback
  FEEDBACK_SENT:          'feedback.sent',

  // Preferences
  PREFERENCES_UPDATED:    'preferences.updated',

  // Devices
  DEVICE_TOKEN_REGISTERED: 'device.token_registered',
  DEVICE_TOKEN_REMOVED:    'device.token_removed',
};

// ── Core audit log function ───────────────────────────────────────────────────
function audit(event, { req, userId, resourceId, resourceType, meta = {} } = {}) {
  const entry = {
    event,
    timestamp:    new Date().toISOString(),
    actor: {
      userId:  userId || req?.user?.id || 'anonymous',
      role:    req?.user?.role || 'unknown',
      ip:      req?.ip || 'unknown',
    },
    resource: {
      type: resourceType,
      id:   resourceId,
    },
    requestId: req?.requestId,
    ...meta,
  };

  logger.audit.info(event, entry);
}

// ── Express middleware factory ─────────────────────────────────────────────────
// Automatically audits common REST patterns based on method + path.
// Attach to routes for zero-config auditing.
function auditMiddleware(event, getResourceId = null) {
  return (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = (body) => {
      // Only audit successful mutations (2xx responses)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const resourceId = getResourceId
          ? getResourceId(req, body)
          : (req.params?.id || body?.id || body?.postId || body?.userId || null);

        audit(event, {
          req,
          resourceId,
          resourceType: event.split('.')[0],
          meta: { statusCode: res.statusCode },
        });
      }
      return originalJson(body);
    };

    next();
  };
}

// ── Route-level audit helpers ──────────────────────────────────────────────────
const auditLogin = (req, success, userId = null) => {
  audit(success ? AUDIT_EVENTS.USER_LOGIN : AUDIT_EVENTS.USER_LOGIN_FAILED, {
    req,
    userId,
    resourceType: 'user',
    meta: { email: req.body?.email, success },
  });
};

const auditPostAction = (event, req, postId) => {
  audit(event, { req, resourceId: postId, resourceType: 'post' });
};

const auditFeedback = (req, feedbackId, postId) => {
  audit(AUDIT_EVENTS.FEEDBACK_SENT, {
    req,
    resourceId: feedbackId,
    resourceType: 'feedback',
    meta: { postId, feedbackType: req.body?.type },
  });
};

module.exports = {
  audit,
  auditMiddleware,
  auditLogin,
  auditPostAction,
  auditFeedback,
  AUDIT_EVENTS,
};
