const nodemailer = require('nodemailer');

const smtpHost = (process.env.EMAIL_HOST || '').trim() || 'smtp.gmail.com';
const smtpPort = Number((process.env.EMAIL_PORT || '').trim() || 587);
const smtpSecure = String(process.env.EMAIL_SECURE || '').trim() === 'true';
const smtpUser = (process.env.EMAIL_USER || '').trim();
const smtpPass = (process.env.EMAIL_PASS || '').trim();

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: smtpUser,
    pass: smtpPass
  },
  // Helps in local/dev setups where TLS inspection causes cert-chain errors
  tls: {
    rejectUnauthorized: false
  }
});

const sendEmail = async ({ email, subject, message }) => {
  try {
    const mailOptions = {
      from: `"Smart Campus" <${(process.env.EMAIL_FROM || process.env.EMAIL_USER || '').trim()}>`,
      to: email,
      subject,
      html: message
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email send failed:', {
      to: email,
      subject,
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      user: smtpUser,
      error: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

const sendActivationEmail = async (to, name, token) => {
  const activationLink = `${(process.env.FRONTEND_URL || '').trim()}/onboarding?token=${token}`;
  const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Activate Your Account</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
          }
          .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            color: white;
            font-size: 28px;
          }
          .content {
            padding: 40px 30px;
          }
          .button {
            display: inline-block;
            padding: 14px 30px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 50px;
            font-weight: bold;
            font-size: 16px;
            margin: 20px 0;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
          }
          .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
          }
          .footer {
            background-color: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
          .note {
            background-color: #fff3cd;
            border: 1px solid #ffeeba;
            color: #856404;
            padding: 15px;
            border-radius: 5px;
            margin-top: 20px;
            font-size: 14px;
          }
          .note strong {
            color: #533f03;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 Welcome to Smart Campus!</h1>
          </div>
          <div class="content">
            <h2>Hello ${name},</h2>
            <p>Your account has been created! Click the button below to complete your registration and set up your account.</p>
            
            <div style="text-align: center;">
              <a href="${activationLink}" class="button">Let's Get Started 🚀</a>
            </div>
            
            <p>Or copy this link to your browser:</p>
            <p style="word-break: break-all; background: #f4f4f4; padding: 10px; border-radius: 5px;">
              ${activationLink}
            </p>
            
            <div class="note">
              <strong>⏰ Note:</strong> This link will expire in 24 hours. If you don't activate your account within this time, you'll need to request a new invitation.
            </div>
            
            <p>If you didn't request this invitation, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Smart Campus. All rights reserved.</p>
            <p style="font-size: 12px;">This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;

  return sendEmail({
    email: to,
    subject: 'Welcome to Smart Campus - Activate Your Account',
    message: html
  });
};

const sendInvitationEmail = async (to, name, role, token) => {
  const activationLink = `${process.env.FRONTEND_URL}/onboarding?token=${token}`;
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const message = `
    <h2>Hi ${name},</h2>
    <p>You are invited to Smart Campus as a <strong>${roleLabel}</strong>.</p>
    <p>Please activate your account using the link below:</p>
    <a href="${activationLink}" target="_blank">Activate Account</a>
    <p>This link will expire in 24 hours.</p>
  `;

  await sendEmail({
    email: to,
    subject: `Smart Campus ${roleLabel} Invitation`,
    message
  });
};

const verifyEmailTransporter = async () => {
  try {
    await transporter.verify();
    console.log(`SMTP Ready: ${smtpHost}:${smtpPort} (secure=${smtpSecure})`);
    return { ok: true };
  } catch (error) {
    console.error('SMTP verification failed:', {
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      user: smtpUser,
      error: error.message,
      stack: error.stack
    });
    return { ok: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  sendActivationEmail,
  sendInvitationEmail,
  verifyEmailTransporter
};
