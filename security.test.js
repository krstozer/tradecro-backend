// src/services/email/templates/postStatus.js
// Sent to the supplier when their post is approved or rejected by their linked trader.

const { baseLayout, badge, btn, detailTable, heading, subheading, bodyText, highlight, escHtml } = require('./base');

const APP_URL = process.env.APP_URL || 'https://tradecro.cronimet.com';

/**
 * @param {object} opts
 * @param {object} opts.supplier - { companyName }
 * @param {object} opts.post     - { id, type, material, quantity, unit, country }
 */
function postApprovedTemplate({ supplier, post }) {
  const postUrl = `${APP_URL}/posts/${post.id}`;

  const content = `
    <div style="margin-bottom:20px;">
      ${badge('✓ Approved', '#4AE89A')}
    </div>

    ${heading('Your post is now live')}
    ${subheading(`Your post has been reviewed and published to all TradeCRO traders.`)}

    <!-- Approved banner -->
    <div style="background-color:rgba(74,232,154,0.08);border:1px solid #4AE89A;border-radius:8px;padding:16px 20px;margin-bottom:4px;">
      <div style="font-size:13px;font-weight:700;color:#4AE89A;margin-bottom:4px;">POST PUBLISHED</div>
      <div style="font-size:22px;font-weight:800;color:#F0F2F5;letter-spacing:-0.5px;">
        ${highlight(post.material, '#4AE89A')}
      </div>
    </div>

    ${detailTable([
      ['Type',     post.type.charAt(0).toUpperCase() + post.type.slice(1)],
      ['Quantity', `${post.quantity.toLocaleString()} ${post.unit}`],
      ['Country',  `📍 ${post.country}`],
    ])}

    ${bodyText(`Hello <strong style="color:#F0F2F5;">${escHtml(supplier.companyName)}</strong>, traders across the CRONIMET group can now see your post. You'll be notified when a trader expresses interest or asks a question.`)}

    ${btn('View Your Post →', postUrl)}
  `;

  return {
    subject: `[TradeCRO] ✓ Post approved — ${post.material} ${post.type}`,
    html:    baseLayout({
      title:     `Post approved — ${post.material}`,
      preheader: `Your ${post.material} ${post.type} has been approved and is now live on TradeCRO.`,
      content,
    }),
    text: `Your post has been approved on TradeCRO.\n\n${post.material} · ${post.quantity} ${post.unit} · ${post.country}\n\nView: ${postUrl}`,
  };
}

/**
 * @param {object} opts
 * @param {object} opts.supplier - { companyName }
 * @param {object} opts.post     - { id, type, material, quantity, unit, country }
 * @param {string} [opts.reason] - Optional rejection reason from trader
 */
function postRejectedTemplate({ supplier, post, reason }) {
  const feedUrl  = `${APP_URL}/create`;

  const content = `
    <div style="margin-bottom:20px;">
      ${badge('Post Rejected', '#E84A4A')}
    </div>

    ${heading('Your post was not approved')}
    ${subheading(`Your post has been reviewed but could not be published at this time.`)}

    <!-- Rejected banner -->
    <div style="background-color:rgba(232,74,74,0.08);border:1px solid #E84A4A;border-radius:8px;padding:16px 20px;margin-bottom:4px;">
      <div style="font-size:13px;font-weight:700;color:#E84A4A;margin-bottom:4px;">NOT PUBLISHED</div>
      <div style="font-size:22px;font-weight:800;color:#F0F2F5;letter-spacing:-0.5px;">
        ${escHtml(post.material)}
      </div>
    </div>

    ${detailTable([
      ['Type',     post.type.charAt(0).toUpperCase() + post.type.slice(1)],
      ['Quantity', `${post.quantity.toLocaleString()} ${post.unit}`],
      ['Country',  `📍 ${post.country}`],
    ])}

    ${reason ? `
      <div style="margin-top:16px;padding:14px 16px;background-color:#1E2329;border-radius:8px;border-left:3px solid #E84A4A;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#4A5260;margin-bottom:6px;">Trader Note</div>
        <p style="margin:0;font-size:13px;color:#8B95A3;line-height:1.6;">${escHtml(reason)}</p>
      </div>` : ''}

    ${bodyText(`Hello <strong style="color:#F0F2F5;">${escHtml(supplier.companyName)}</strong>, please contact your linked trader for more details. You may create a revised post if needed.`)}

    ${btn('Create New Post →', feedUrl, '#363D48')}
  `;

  return {
    subject: `[TradeCRO] Post not approved — ${post.material} ${post.type}`,
    html:    baseLayout({
      title:     `Post not approved — ${post.material}`,
      preheader: `Your ${post.material} ${post.type} was reviewed but could not be published.`,
      content,
    }),
    text: `Your post was not approved on TradeCRO.\n\n${post.material} · ${post.quantity} ${post.unit}${reason ? `\n\nReason: ${reason}` : ''}\n\nCreate new post: ${feedUrl}`,
  };
}

module.exports = { postApprovedTemplate, postRejectedTemplate };
