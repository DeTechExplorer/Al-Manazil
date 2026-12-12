import nodemailer from "nodemailer";
import crypto from "crypto";


const createTransporter = () => {
    if (process.env.EMAIL_PROVIDER === 'gmail') {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }

    if (process.env.EMAIL_PROVIDER === 'sendgrid') {
        return nodemailer.createTransport({
            host: 'smtp.sendgrid.net',
            port: 587,
            auth: {
                user: 'apikey',
                pass: process.env.SENDGRID_API_KEY
            }
        });
    }


    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });
};


const emailConfigured = () => Boolean(process.env.EMAIL_PROVIDER || process.env.SMTP_HOST);

const logInsteadOfSending = (to, summary, { required = true } = {}) => {
    if (process.env.NODE_ENV === 'production') {
        if (required) throw new Error('Email is not configured');
        console.warn(`Email not configured, skipped: ${summary}`);
        return;
    }
    console.log(`[email not configured] To ${to}: ${summary}`);
};

export const generateOTP = () => crypto.randomInt(100000, 1000000).toString();


const codeEmailHtml = ({ heading, intro, label, code, fullName }) => `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #006c35 0%, #ce1126 100%); padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">
                                            <span style="font-size: 32px;">م</span> Manazil
                                        </h1>
                                        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0; font-size: 14px;">Find Your Home</p>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #1a1a2e; margin: 0 0 10px; font-size: 24px;">${heading}</h2>
                                        <p style="color: #64748b; margin: 0 0 30px; font-size: 16px; line-height: 1.6;">
                                            Hello ${fullName || 'there'},<br><br>
                                            ${intro}
                                        </p>
                                        
                                        <!-- OTP Box -->
                                        <div style="background: linear-gradient(135deg, #006c35 0%, #ce1126 100%); border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0;">
                                            <p style="color: rgba(255,255,255,0.9); margin: 0 0 10px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">${label}</p>
                                            <h1 style="color: #ffffff; margin: 0; font-size: 48px; font-weight: 700; letter-spacing: 8px;">${code}</h1>
                                        </div>
                                        
                                        <p style="color: #64748b; margin: 0; font-size: 14px; line-height: 1.6;">
                                            This code will expire in <strong>10 minutes</strong>.<br>
                                            If you didn't request this code, please ignore this email.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                                        <p style="color: #94a3b8; margin: 0; font-size: 12px;">
                                            © ${new Date().getFullYear()} Manazil. All rights reserved.<br>
                                            UAE's Premier Rental Platform
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
`;

const sendCodeEmail = async ({ email, subject, summary, ...content }) => {
    if (!emailConfigured()) return logInsteadOfSending(email, summary);
    const transporter = createTransporter();
    try {
        const info = await transporter.sendMail({
            from: `"Manazil" <${process.env.EMAIL_USER || 'noreply@manazil.ae'}>`,
            to: email,
            subject,
            html: codeEmailHtml(content)
        });
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending code email:', error);
        throw new Error('Failed to send email');
    }
};

export const sendOTPEmail = (email, otp, fullName) => sendCodeEmail({
    email,
    subject: 'Verify Your Manazil Account - OTP Code',
    summary: `verification code ${otp}`,
    heading: 'Verify Your Email',
    intro: 'Thank you for registering with Manazil! Please use the verification code below to complete your registration.',
    label: 'Your Verification Code',
    code: otp,
    fullName
});

export const sendPasswordResetEmail = (email, code) => sendCodeEmail({
    email,
    subject: 'Reset Your Manazil Password',
    summary: `password reset code ${code}`,
    heading: 'Reset Your Password',
    intro: 'We received a request to reset your Manazil password. Use the code below to choose a new one.',
    label: 'Your Reset Code',
    code,
    fullName: null
});


export const sendWelcomeEmail = async (email, fullName) => {
    if (!emailConfigured()) return logInsteadOfSending(email, 'welcome email', { required: false });
    const transporter = createTransporter();

    const mailOptions = {
        from: `"Manazil" <${process.env.EMAIL_USER || 'noreply@manazil.ae'}>`,
        to: email,
        subject: 'Welcome to Manazil! 🏠',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden;">
                                <tr>
                                    <td style="background: linear-gradient(135deg, #006c35 0%, #ce1126 100%); padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Welcome to Manazil! 🎉</h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <p style="color: #1a1a2e; font-size: 18px; margin: 0 0 20px;">Hello ${fullName},</p>
                                        <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                                            Your account has been verified successfully! You can now start browsing thousands of verified rental properties across the UAE.
                                        </p>
                                        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/tenant/search" 
                                           style="display: inline-block; background: linear-gradient(135deg, #006c35 0%, #ce1126 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 8px; font-weight: 600;">
                                            Start Browsing Properties
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return { success: false };
    }
};

export const sendPaymentReminderEmail = async (toEmail, tenantName, propertyTitle, amount, dueDate, isOverdue, landlordName) => {
    if (!emailConfigured()) return logInsteadOfSending(toEmail, `payment reminder, AED ${amount} due ${dueDate}`);
    const transporter = createTransporter();
    const subject = isOverdue
        ? `⚠️ Overdue Payment Reminder - ${propertyTitle}`
        : `Payment Reminder - ${propertyTitle}`;

    const formattedAmount = new Intl.NumberFormat('en-AE').format(amount);

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #006400, #cc0000); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Manazil</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0;">Payment ${isOverdue ? 'Overdue Notice' : 'Reminder'}</p>
      </div>
      
      <div style="padding: 30px;">
        <p style="color: #374151; font-size: 16px;">Dear ${tenantName},</p>
        
        ${isOverdue ? `
        <div style="background: #fef2f2; border-left: 4px solid #cc0000; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="color: #cc0000; font-weight: bold; margin: 0;">⚠️ Your payment is overdue</p>
          <p style="color: #374151; margin: 8px 0 0;">Please make the payment as soon as possible to avoid any penalties.</p>
        </div>
        ` : `
        <div style="background: #f0fdf4; border-left: 4px solid #006400; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="color: #006400; font-weight: bold; margin: 0;">📅 Upcoming payment due</p>
          <p style="color: #374151; margin: 8px 0 0;">This is a friendly reminder about your upcoming rent payment.</p>
        </div>
        `}
        
        <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h3 style="color: #111827; margin: 0 0 15px;">Payment Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Property</td>
              <td style="padding: 8px 0; color: #111827; font-weight: 600; text-align: right;">${propertyTitle}</td>
            </tr>
            <tr style="border-top: 1px solid #e5e7eb;">
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Amount Due</td>
              <td style="padding: 8px 0; color: #cc0000; font-weight: 700; font-size: 18px; text-align: right;">AED ${formattedAmount}</td>
            </tr>
            <tr style="border-top: 1px solid #e5e7eb;">
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Due Date</td>
              <td style="padding: 8px 0; color: #111827; font-weight: 600; text-align: right;">${dueDate}</td>
            </tr>
          </table>
        </div>
        
        <p style="color: #374151; font-size: 14px;">Please contact your landlord if you have any questions regarding this payment.</p>
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          This reminder was sent by ${landlordName} via Manazil.<br/>
          Manazil — UAE Rental Platform
        </p>
      </div>
    </div>
    `;

    await transporter.sendMail({
        from: `"Manazil" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: toEmail,
        subject,
        html
    });
};