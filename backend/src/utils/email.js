const nodemailer = require("nodemailer");

const getTransporter = () => {
  const smtpHost = (process.env.EMAIL_HOST || "").trim() || "smtp.gmail.com";
  const smtpPort = Number((process.env.EMAIL_PORT || "").trim() || 587);
  const smtpSecure = String(process.env.EMAIL_SECURE || "").trim() === "true";

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: (process.env.EMAIL_USER || "").trim(),
      pass: (process.env.EMAIL_PASS || "").trim(),
    },
    // Useful on local networks where SSL interception is enabled.
    tls: {
      rejectUnauthorized: false,
    },
  });
};

const sendEmail = async ({ email, subject, message }) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `Smart Campus <${(process.env.EMAIL_FROM || process.env.EMAIL_USER || "").trim()}>`,
    to: email,
    subject,
    html: message,
  });
};

const sendInvitationEmail = async ({
  email,
  role,
  collegeName,
  branchName,
  onboardingUrl,
  customMessage,
}) => {
  const message = `
    <h2>Welcome to Smart Campus ERP</h2>
    <p>You have been invited as <strong>${role}</strong>.</p>
    <p><strong>College:</strong> ${collegeName}</p>
    <p><strong>Branch:</strong> ${branchName}</p>
    ${customMessage ? `<p><strong>Message from admin:</strong> ${customMessage}</p>` : ""}
    <p>Complete your onboarding using the secure link below:</p>
    <p><a href="${onboardingUrl}" target="_blank" rel="noopener noreferrer">Let's Get Started</a></p>
    <p>This link expires in 24 hours.</p>
  `;

  return sendEmail({
    email,
    subject: "You're invited to Smart Campus ERP",
    message,
  });
};

module.exports = {
  sendEmail,
  sendInvitationEmail,
};
