import nodemailer from 'nodemailer'

let transporter = null

function getTransporter() {
  if (transporter) return transporter
  const user = (process.env.SMTP_USER || '').trim()
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '')
  if (!user || !pass) return null

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: { user, pass },
  })
  return transporter
}

function wrapBrandedLayout({ preheader, badge, headline, bodyHtml, ctaLabel, ctaUrl }) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${headline}</title>
</head>
<body style="margin:0;padding:0;background-color:#0F172A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#F8FAFC;">
  <span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0F172A;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background-color:#1E293B;border:1px solid #334155;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #334155;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:22px;font-weight:800;letter-spacing:-0.02em;">
                    <span style="color:#F8FAFC;">Sell</span><span style="color:#84CC16;">Gym</span>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;background-color:#0F172A;border:1px solid #334155;border-radius:999px;padding:4px 12px;font-size:11px;font-weight:700;color:#22D3EE;">
                      ${badge}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 14px 0;font-size:24px;line-height:1.25;font-weight:800;color:#F8FAFC;">
                ${headline}
              </h1>
              <div style="font-size:15px;line-height:1.6;color:#CBD5E1;">
                ${bodyHtml}
              </div>
              ${
                ctaLabel && ctaUrl
                  ? `<div style="margin-top:26px;">
                      <a href="${ctaUrl}" style="display:inline-block;background-color:#84CC16;color:#0F172A;text-decoration:none;font-weight:800;font-size:15px;padding:14px 24px;border-radius:12px;border-bottom:4px solid #4D7C0F;">
                        ${ctaLabel} →
                      </a>
                    </div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#0F172A;border-top:1px solid #334155;font-size:12px;color:#94A3B8;">
              <p style="margin:0 0 6px 0;">
                Flight Simulator for Sales &amp; Marketing • Daily 5-Minute Reps
              </p>
              <p style="margin:0;">
                Watch daily teardowns on <a href="https://www.youtube.com/@veertheboos" style="color:#EF4444;font-weight:700;text-decoration:none;">YouTube (@veertheboos)</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

async function sendMail({ to, subject, html, text }) {
  const client = getTransporter()
  if (!client) {
    return { sent: false, reason: 'SMTP_USER or SMTP_PASS missing' }
  }
  const fromName = process.env.SMTP_FROM_NAME || 'SellGym'
  const fromEmail = process.env.SMTP_USER
  const info = await client.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject,
    text,
    html,
  })
  return { sent: true, messageId: info.messageId }
}

export const mailer = {
  async verifySmtp() {
    const client = getTransporter()
    if (!client) return { configured: false }
    try {
      await client.verify()
      return { configured: true, verified: true, user: process.env.SMTP_USER }
    } catch (err) {
      return { configured: true, verified: false, error: err.message }
    }
  },

  async sendWelcomeEmail({ to, name, role, referralCode, appUrl = 'http://127.0.0.1:4173' }) {
    const html = wrapBrandedLayout({
      preheader: 'Welcome to SellGym — your Flight Simulator for Sales & Marketing is ready.',
      badge: 'WELCOME PILOT',
      headline: `Welcome to the Sales World, ${name}!`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Your free <strong>SellGym</strong> player profile is active (Track: <strong>${role}</strong>).</p>
        <p style="margin:0 0 12px 0;">Start with Zone 1: break through Alex Rivera's inbox, beat your first Chapter Boss, and build your Swipe Vault.</p>
        <div style="background-color:#0F172A;border:1px solid #334155;border-radius:12px;padding:14px;margin-top:16px;">
          <strong style="color:#F59E0B;">🎁 Invite 2 Friends Bonus:</strong><br/>
          Share your referral link (<code style="color:#84CC16;">${appUrl}/?ref=${referralCode}</code>) to unlock <strong>+200 XP &amp; +1 Streak Freeze</strong>.
        </div>
      `,
      ctaLabel: 'Enter Sales World Now',
      ctaUrl: appUrl,
    })

    return sendMail({
      to,
      subject: `Welcome to SellGym, ${name}! Your Sales Simulator is Ready`,
      text: `Welcome to SellGym, ${name}! Enter the simulator at ${appUrl}. Referral code: ${referralCode}`,
      html,
    })
  },

  async sendAchievementEmail({ to, name, title, xp, pipelineRevenue, appUrl = 'http://127.0.0.1:4173' }) {
    const html = wrapBrandedLayout({
      preheader: `Achievement Unlocked: ${title}`,
      badge: 'ACHIEVEMENT UNLOCKED',
      headline: `🏆 ${title}`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Nice work, <strong>${name}</strong>! You just unlocked a new milestone inside SellGym.</p>
        <table width="100%" cellspacing="0" cellpadding="8" style="background-color:#0F172A;border:1px solid #334155;border-radius:12px;margin-top:12px;">
          <tr>
            <td style="color:#FBBF24;font-weight:800;font-size:14px;">Total XP: ${xp}</td>
            <td align="right" style="color:#84CC16;font-weight:800;font-size:14px;">Pipeline: $${Number(pipelineRevenue || 0).toLocaleString()}</td>
          </tr>
        </table>
      `,
      ctaLabel: 'View Your Trophy Wall',
      ctaUrl: appUrl,
    })

    return sendMail({
      to,
      subject: `🏆 SellGym Achievement Unlocked: ${title}`,
      text: `Congrats ${name}! You unlocked "${title}" (${xp} XP, $${pipelineRevenue} simulated pipeline).`,
      html,
    })
  },

  async sendPasswordResetEmail({ to, name, resetCode }) {
    const html = wrapBrandedLayout({
      preheader: `Your SellGym password reset code is ${resetCode}`,
      badge: 'PASSWORD RESET',
      headline: 'Reset Your SellGym Password',
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Hey ${name || 'there'}, use this 6-digit verification code to reset your SellGym password (valid for 15 minutes):</p>
        <div style="background-color:#0F172A;border:2px solid #84CC16;border-radius:12px;padding:16px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#84CC16;margin:16px 0;">
          ${resetCode}
        </div>
        <p style="margin:0;color:#94A3B8;font-size:13px;">If you didn't request a reset, you can safely ignore this email.</p>
      `,
      ctaLabel: '',
      ctaUrl: '',
    })

    return sendMail({
      to,
      subject: `Your SellGym Password Reset Code: ${resetCode}`,
      text: `Your SellGym password reset code is: ${resetCode}`,
      html,
    })
  },

  async sendMarketingEmail({ to, name, subject, headline, bodyHtml, ctaLabel, ctaUrl }) {
    const html = wrapBrandedLayout({
      preheader: headline,
      badge: 'SELLGYM UPDATE',
      headline,
      bodyHtml: `<p style="margin:0 0 12px 0;">Hey ${name || 'Builder'},</p>${bodyHtml}`,
      ctaLabel: ctaLabel || 'Play Today’s 5-Min Rep',
      ctaUrl: ctaUrl || 'http://127.0.0.1:4173',
    })

    return sendMail({
      to,
      subject,
      text: `${headline} — Play at ${ctaUrl || 'http://127.0.0.1:4173'}`,
      html,
    })
  },
}
