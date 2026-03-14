// src/services/email/emailService.js
// Central email sending service.
// Uses nodemailer with SMTP transport.
// Wraps all templates and provides a clean interface for controllers.

const logger = require('../../utils/logger');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  try {
    const nodemailer = require('nodemailer');

    if (!process.env.SMTP_HOST) {
      // Dev mode: log to console, don't actually send
      transporter = nodemailer.createTransport({ jsonTransport: true });
      logger.info('Email service: dev mode (no SMTP configured — emails logged only)');
    } else {
      transporter = nodemailer.createTransport({
        host:   process.env.SMTP_HOST,
        port:   parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        pool:          true,
        maxConnections: 5,
        rateDelta:      1000,
        rateLimit:      10,  // max 10 emails/sec
      });
      logger.info('Email service initialized', { host: process.env.SMTP_HOST });
    }

    return transporter;
  } catch (err) {
    logger.warn(`Email service unavailable: ${err.message}`);
    return null;
  }
}

const FROM = process.env.SMTP_FROM || 'TradeCRO <noreply@tradecro.cronimet.com>';

/**
 * Send a single email.
 * @param {string}  to      - recipient email address
 * @param {string}  subject - email subject
 * @param {string}  html    - HTML body
 * @param {string}  text    - plain text fallback
 */
async function sendEmail({ to, subject, html, text }) {
  if (process.env.NODE_ENV === 'test') return; // never send in tests

  const mailer = getTransporter();
  if (!mailer) return;

  try {
    const info = await mailer.sendMail({ from: FROM, to, subject, html, text });

    if (process.env.SMTP_HOST) {
      logger.info('Email sent', { to, subject, messageId: info.messageId });
    } else {
      // Dev mode — log the email content
      logger.debug('Email (dev mode)', { to, subject, preview: text?.slice(0, 100) });
    }
  } catch (err) {
    // Never throw — email failure should not break request flow
    logger.error('Email send failed', { to, subject, error: err.message });
  }
}

// ── Template-specific senders ─────────────────────────────────────────────────

async function sendNewMatch({ trader, post, score }) {
  const { newMatchTemplate } = require('./templates/newMatch');
  const { subject, html, text } = newMatchTemplate({ trader, post, score });
  await sendEmail({ to: trader.email, subject, html, text });
}

async function sendPostApproved({ supplier, post }) {
  const { postApprovedTemplate } = require('./templates/postStatus');
  const { subject, html, text } = postApprovedTemplate({ supplier, post });
  await sendEmail({ to: supplier.email, subject, html, text });
}

async function sendPostRejected({ supplier, post, reason }) {
  const { postRejectedTemplate } = require('./templates/postStatus');
  const { subject, html, text } = postRejectedTemplate({ supplier, post, reason });
  await sendEmail({ to: supplier.email, subject, html, text });
}

async function sendFeedbackNotification({ recipient, post, feedbackType, message }) {
  const { feedbackTemplate } = require('./templates/feedback');
  const { subject, html, text } = feedbackTemplate({ recipient, post, feedbackType, message });
  await sendEmail({ to: recipient.email, subject, html, text });
}

async function sendSupplierLinked({ trader, supplier }) {
  const { supplierLinkedTemplate } = require('./templates/supplierLinked');
  const { subject, html, text } = supplierLinkedTemplate({ trader, supplier });
  await sendEmail({ to: trader.email, subject, html, text });
}

async function sendWelcome({ user }) {
  const { welcomeTemplate } = require('./templates/welcome');
  const { subject, html, text } = welcomeTemplate({ user });
  await sendEmail({ to: user.email, subject, html, text });
}

// ── Batch sender (for match notifications) ────────────────────────────────────
async function sendMatchBatch(matches, post) {
  if (!matches.length) return;
  // Stagger sends to respect SMTP rate limits
  for (const { trader, score } of matches) {
    await sendNewMatch({ trader, post, score });
    await new Promise(r => setTimeout(r, 100)); // 100ms between each
  }
}

module.exports = {
  sendEmail,
  sendNewMatch,
  sendMatchBatch,
  sendPostApproved,
  sendPostRejected,
  sendFeedbackNotification,
  sendSupplierLinked,
  sendWelcome,
};
