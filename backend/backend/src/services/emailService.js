const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.ethereal.email';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || '"Event Management System" <noreply@events.com>';

// For local development
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

let transporter = null;

if (SMTP_USER && SMTP_PASS) {
  // If using Gmail, it's safer to use the 'service' property
  if (SMTP_HOST.includes('gmail.com')) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      // This is the magic line that forces IPv4 and fixes the ENETUNREACH error on Render!
      family: 4 
    });
  } else {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
}

/**
 * Sends a welcome email containing account credentials and verification link.
 * @param {string} email - User's email ID
 * @param {string} name - User's name
 * @param {string} tempPassword - Generated temporary password
 * @param {string} verificationToken - Token for email verification
 */
const sendCredentialsEmail = async (email, name, tempPassword, verificationToken) => {
  const verifyUrl = `${FRONTEND_URL}/verify-email/${verificationToken}`;

  const mailOptions = {
    from: SMTP_FROM,
    to: email,
    subject: 'Your Account Credentials - Action Required',
    text: `Hello ${name},\n\nYour account has been created successfully.\n\nHere are your login credentials:\nEmail: ${email}\nTemporary Password: ${tempPassword}\n\nPlease verify your email first by visiting:\n${verifyUrl}\n\nAfter verification, please log in and change your password immediately.\n\nBest regards,\nEvent Management Team`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6;">
        <h2 style="color: #2c3e50;">Welcome to the System, ${name}!</h2>
        <p>Your account has been created by the administrator.</p>
        <p>Please use the credentials below to log in:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #3498db; max-width: 450px;">
          <table style="width: 100%;">
            <tr>
              <td style="padding: 5px 0; font-weight: bold; width: 150px;">Email ID:</td>
              <td style="padding: 5px 0;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; font-weight: bold;">Temporary Password:</td>
              <td style="padding: 5px 0; font-family: monospace; font-size: 15px; color: #e74c3c;">${tempPassword}</td>
            </tr>
          </table>
        </div>
        <p style="margin-top: 20px;"><strong>Action Required:</strong> You must verify your email address before logging in.</p>
        <a href="${verifyUrl}" style="display: inline-block; background-color: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">Verify Email</a>
        
        <p style="color: #e67e22; font-weight: bold; margin-top: 20px;">Important: You will be prompted to change this temporary password upon your first login.</p>
        <br/>
        <p>Best regards,</p>
        <p><strong>Event Management Team</strong></p>
      </div>
    `,
  };

  if (transporter) {
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✉️ Email sent successfully to ${email}. Message ID: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error(`❌ Failed to send email via SMTP to ${email}:`, error.message);
      console.log(`✉️ [FALLBACK LOG] Email credentials details:\nTo: ${email}\nName: ${name}\nTemporary Password: ${tempPassword}\nVerification URL: ${verifyUrl}`);
      return null;
    }
  } else {
    console.log(`\n✉️ [MOCK EMAIL] No SMTP credentials configured. Printing credentials for ${name} (${email}):`);
    console.log(`--------------------------------------------------`);
    console.log(`To: ${email}`);
    console.log(`Subject: ${mailOptions.subject}`);
    console.log(`Temporary Password: ${tempPassword}`);
    console.log(`Verification URL: ${verifyUrl}`);
    console.log(`--------------------------------------------------\n`);
    return { mock: true, messageId: 'mock-id-' + Date.now() };
  }
};

module.exports = {
  sendCredentialsEmail,
};
