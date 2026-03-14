// src/services/email/templates/feedback.js
// Sent to the post owner (supplier) when a trader sends interest or a question.

const { baseLayout, badge, btn, detailTable, heading, subheading, bodyText, highlight, escHtml } = require('./base');

const APP_URL = process.env.APP_URL || 'https://tradecro.cronimet.com';

const FEEDBACK_CONFIG = {
  interest: {
    label:   '👋 Interest Received',
    color:   '#4AE89A',
    heading: 'A trader is interested in your post',
    icon:    '👋',
  },
  question: {
    label:   '❓ Question Received',
    color:   '#E8C84A',
    heading: 'A trader asked a question about your post',
    icon:    '❓',
  },
};

/**
 * @param {object} opts
 * @param {object} opts.recipient   - { companyName } — the post owner
 * @param {object} opts.post        - { id, type, material, quantity, unit, country }
 * @param {string} opts.feedbackType - 'interest' | 'question'
 * @param {string} opts.message     - The trader's message
 */
function feedbackTemplate({ recipient, post, feedbackType, message }) {
  const cfg     = FEEDBACK_CONFIG[feedbackType] || FEEDBACK_CONFIG.interest;
  const postUrl = `${APP_URL}/posts/${post.id}`;

  const content = `
    <div style="margin-bottom:20px;">
      ${badge(cfg.label, cfg.color)}
    </div>

    ${heading(cfg.heading)}
    ${subheading(`A CRONIMET trader has responded to your ${post.material} ${post.type}.`)}

    <!-- Message bubble -->
    <div style="background-color:#1E2329;border-radius:8px;padding:20px;margin:20px 0;border-left:3px solid ${cfg.color};">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#4A5260;margin-bottom:10px;">
        ${feedbackType === 'interest' ? 'Expression of Interest' : 'Question'}
      </div>
      <p style="margin:0;font-size:15px;color:#F0F2F5;line-height:1.7;font-style:italic;">
        "${escHtml(message)}"
      </p>
      <div style="margin-top:10px;font-size:12px;color:#4A5260;">— CRONIMET Trader (anonymous)</div>
    </div>

    <!-- Post context -->
    <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#4A5260;margin-bottom:8px;">
      Your Post
    </div>

    ${detailTable([
      ['Material', post.material],
      ['Quantity', `${post.quantity.toLocaleString()} ${post.unit}`],
      ['Country',  `📍 ${post.country}`],
      ['Type',     post.type.charAt(0).toUpperCase() + post.type.slice(1)],
    ])}

    ${bodyText(`Hello <strong style="color:#F0F2F5;">${escHtml(recipient.companyName)}</strong>, your linked trader has been notified and will be in contact with you directly to progress this enquiry.`)}

    ${btn('View Post →', postUrl)}
  `;

  return {
    subject: `[TradeCRO] ${cfg.icon} ${feedbackType === 'interest' ? 'Interest in' : 'Question about'} your ${post.material} ${post.type}`,
    html:    baseLayout({
      title:     `${feedbackType === 'interest' ? 'Interest in' : 'Question about'} your post`,
      preheader: `A CRONIMET trader responded to your ${post.material} ${post.type}: "${message.slice(0, 80)}${message.length > 80 ? '...' : ''}"`,
      content,
    }),
    text: `A trader responded to your post on TradeCRO.\n\nType: ${feedbackType}\nMessage: ${message}\n\nPost: ${post.material} · ${post.quantity} ${post.unit} · ${post.country}\n\nView: ${postUrl}`,
  };
}

module.exports = { feedbackTemplate };
