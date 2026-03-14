// src/services/email/templates/base.js
// Shared HTML email shell. All templates wrap their content in this layout.
// Inline styles required for maximum email client compatibility.

const APP_URL  = process.env.APP_URL  || 'https://tradecro.cronimet.com';
const LOGO_URL = process.env.LOGO_URL || `${APP_URL}/logo.png`;

/**
 * Wraps content HTML in the TradeCRO branded shell.
 * @param {object} opts
 * @param {string} opts.title      - Email subject / pre-header text
 * @param {string} opts.preheader  - Text shown in inbox preview (hidden in body)
 * @param {string} opts.content    - Main HTML body content
 * @returns {string} Full HTML email
 */
function baseLayout({ title, preheader = '', content }) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escHtml(title)}</title>
  <!--[if mso]>
  <noscript>
    <xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#0D0F12;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

  <!-- Pre-header (inbox preview text) -->
  <div style="display:none;font-size:1px;color:#0D0F12;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
    ${escHtml(preheader)}&#8203;&zwnj;&#8203;&zwnj;&#8203;&zwnj;&#8203;&zwnj;&#8203;&zwnj;&#8203;&zwnj;&#8203;&zwnj;
  </div>

  <!-- Email wrapper -->
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
    style="background-color:#0D0F12;min-height:100vh;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <!-- Card -->
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"
          style="max-width:600px;width:100%;background-color:#161A1F;border:1px solid #2A2F38;border-radius:12px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #2A2F38;background-color:#161A1F;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="font-size:22px;font-weight:800;letter-spacing:-1px;color:#F0F2F5;">
                      TRADE<span style="color:#4AE89A;">CRO</span>
                    </span>
                    <div style="font-size:10px;font-weight:700;letter-spacing:2px;color:#4A5260;margin-top:2px;text-transform:uppercase;">
                      CRONIMET INTERNAL TRADING PLATFORM
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px;border-top:1px solid #2A2F38;background-color:#0D0F12;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="font-size:11px;color:#4A5260;line-height:1.6;">
                    <strong style="color:#8B95A3;">TradeCRO</strong> — CRONIMET Group Internal Platform<br />
                    This is an automated notification. Please do not reply to this email.<br />
                    <a href="${APP_URL}" style="color:#4AE89A;text-decoration:none;">Open TradeCRO</a>
                    &nbsp;·&nbsp;
                    <a href="${APP_URL}/preferences" style="color:#4AE89A;text-decoration:none;">Manage Notifications</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
        <!-- End card -->

      </td>
    </tr>
  </table>

</body>
</html>`;
}

// ── Shared UI components ──────────────────────────────────────────────────────

function badge(text, color = '#4AE89A') {
  return `<span style="display:inline-block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;padding:3px 10px;border-radius:4px;border:1px solid ${color};color:${color};background-color:${color}18;">${escHtml(text)}</span>`;
}

function btn(text, url, color = '#4AE89A') {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
      <tr>
        <td style="border-radius:8px;background-color:${color};">
          <a href="${url}" style="display:inline-block;padding:12px 28px;font-size:13px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#0D0F12;text-decoration:none;border-radius:8px;">${escHtml(text)}</a>
        </td>
      </tr>
    </table>`;
}

function detailTable(rows) {
  const cells = rows.map(([label, value]) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #2A2F38;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#4A5260;width:35%;">${escHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #2A2F38;font-size:14px;color:#F0F2F5;font-weight:500;text-align:right;">${value}</td>
    </tr>`).join('');

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
      style="background-color:#1E2329;border-radius:8px;padding:4px 16px;margin-top:16px;">
      ${cells}
    </table>`;
}

function heading(text) {
  return `<h2 style="margin:0 0 8px;font-size:24px;font-weight:800;letter-spacing:-0.8px;color:#F0F2F5;">${escHtml(text)}</h2>`;
}

function subheading(text) {
  return `<p style="margin:0 0 20px;font-size:14px;color:#8B95A3;line-height:1.6;">${escHtml(text)}</p>`;
}

function bodyText(text) {
  return `<p style="margin:0 0 16px;font-size:15px;color:#8B95A3;line-height:1.7;">${text}</p>`;
}

function highlight(value, color = '#4AE89A') {
  return `<strong style="color:${color};">${escHtml(String(value))}</strong>`;
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { baseLayout, badge, btn, detailTable, heading, subheading, bodyText, highlight, escHtml };
