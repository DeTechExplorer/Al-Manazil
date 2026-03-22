import nodemailer from "nodemailer";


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


export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};


export const sendOTPEmail = async (email, otp, fullName) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: `"Manazil" <${process.env.EMAIL_USER || 'noreply@manazil.ae'}>`,
        to: email,
        subject: 'Verify Your Manazil Account - OTP Code',
        html: `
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
                                        <h2 style="color: #1a1a2e; margin: 0 0 10px; font-size: 24px;">Verify Your Email</h2>
                                        <p style="color: #64748b; margin: 0 0 30px; font-size: 16px; line-height: 1.6;">
                                            Hello ${fullName || 'there'},<br><br>
                                            Thank you for registering with Manazil! Please use the verification code below to complete your registration.
                                        </p>
                                        
                                        <!-- OTP Box -->
                                        <div style="background: linear-gradient(135deg, #006c35 0%, #ce1126 100%); border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0;">
                                            <p style="color: rgba(255,255,255,0.9); margin: 0 0 10px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Your Verification Code</p>
                                            <h1 style="color: #ffffff; margin: 0; font-size: 48px; font-weight: 700; letter-spacing: 8px;">${otp}</h1>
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
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('OTP email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending OTP email:', error);
        throw new Error('Failed to send verification email');
    }
};


export const sendWelcomeEmail = async (email, fullName) => {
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
        // Don't throw - welcome email is not critical
        return { success: false };
    }
};