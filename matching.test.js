// src/services/email/templates/newMatch.js
// Sent to traders whose preferences match a newly approved post.

const { baseLayout, badge, btn, detailTable, heading, subheading, bodyText, highlight, escHtml } = require('./base');

const APP_URL = process.env.APP_URL || 'https://tradecro.cronimet.com';

const TYPE_COLORS = { offer: '#4AE89A', request: '#4A9AE8' };

/**
 * @param {object} opts
 * @param {object} opts.trader  - { companyName, email }
 * @param {object} opts.post    - { id, type, material, quantity, unit, country, description }
 * @param {number} opts.score   - Match score 0-100
 */
function newMatchTemplate({ trader, post, score }) {
  const typeColor   = TYPE_COLORS[post.type] || '#4AE89A';
  const postUrl     = `${APP_URL}/posts/${post.id}`;
  const scoreLabel  = score >= 80 ? 'Strong Match' : score >= 50 ? 'Good Match' : 'Match';
  const scoreColor  = score >= 80 ? '#4AE89A' : score >= 50 ? '#E8C84A' : '#8B95A3';

  const content = `
    <!-- Score pill -->
    <div style="margin-bottom:20px;">
      ${badge(scoreLabel, scoreColor)}
      &nbsp;
      ${badge(post.type, typeColor)}
    </div>

    ${heading(`New ${post.type === 'offer' ? 'Offer' : 'Request'}: ${post.material}`)}
    ${subheading(`A new post matching your preferences is available on TradeCRO.`)}

    <!-- Quantity highlight -->
    <div style="background-color:#1E2329;border-radius:8px;padding:20px 16px;margin-bottom:4px;border-left:3px solid ${typeColor};">
      <div style="font-size:36px;font-weight:800;letter-spacing:-1.5px;color:#F0F2F5;line-height:1;">
        ${escHtml(post.quantity.toLocaleString())}
        <span style="font-size:16px;font-weight:400;color:#8B95A3;"> ${escHtml(post.unit)}</span>
      </div>
      <div style="font-size:13px;color:#8B95A3;margin-top:4px;">of ${highlight(post.material, typeColor)}</div>
    </div>

    ${detailTable([
      ['Country',   `📍 ${post.country}`],
      ['Type',      post.type.charAt(0).toUpperCase() + post.type.slice(1)],
      ['Match Score', `${score}/100`],
    ])}

    ${post.description ? `
      <div style="margin-top:16px;padding:14px 16px;background-color:#1E2329;border-radius:8px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#4A5260;margin-bottom:6px;">Description</div>
        <p style="margin:0;font-size:13px;color:#8B95A3;line-height:1.6;">${escHtml(post.description)}</p>
      </div>` : ''}

    ${bodyText(`Hello <strong style="color:#F0F2F5;">${escHtml(trader.companyName)}</strong>, this post matches your saved preferences. Log in to send feedback or ask a question.`)}

    ${btn('View Post →', postUrl)}

    <p style="margin-top:20px;font-size:12px;color:#4A5260;">
      Match score is based on your saved material and country preferences plus past activity.
      <a href="${APP_URL}/preferences" style="color:#4AE89A;text-decoration:none;">Update preferences</a>
    </p>
  `;

  return {
    subject: `[TradeCRO] ${scoreLabel}: ${post.material} ${post.type} from ${post.country}`,
    html:    baseLayout({
      title:     `New ${post.type} match — ${post.material}`,
      preheader: `${post.quantity.toLocaleString()} ${post.unit} of ${post.material} from ${post.country} matches your preferences.`,
      content,
    }),
    text: `New ${post.type} match on TradeCRO\n\n${post.material} · ${post.quantity} ${post.unit} · ${post.country}\n\nView: ${postUrl}`,
  };
}

module.exports = { newMatchTemplate };
