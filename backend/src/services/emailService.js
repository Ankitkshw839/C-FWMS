/**
 * Email Notification Service
 * Handles sending emails for various system events
 */

const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initialized = false;
    this.initializeTransporter();
  }

  /**
   * Initialize email transporter
   */
  initializeTransporter() {
    try {
      if (!process.env.SMTP_HOST || !process.env.SMTP_PORT) {
        console.warn('⚠️  Email: SMTP configuration not found. Email service disabled.');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      this.initialized = true;
      console.log('✅ Email: Service initialized');
    } catch (error) {
      console.error('❌ Email: Initialization failed:', error.message);
      this.initialized = false;
    }
  }

  /**
   * Send generic email
   * @param {string} to - Recipient email
   * @param {string} subject - Email subject
   * @param {string} html - HTML content
   * @param {string} text - Plain text content (optional)
   */
  async sendEmail(to, subject, html, text = '') {
    if (!this.initialized) {
      console.warn('⚠️  Email: Service not initialized. Skipping email.');
      return { success: false, message: 'Email service not configured' };
    }

    try {
      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'C-FWMS'}" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML if no text provided
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Email send error:', error.message);
      return { success: false, message: error.message };
    }
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(user) {
    const subject = 'Welcome to C-FWMS';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">Welcome to Canteen Food Waste Management System!</h2>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your account has been successfully created.</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Role:</strong> ${user.role}</p>
        <p>You can now log in to the system and start managing canteen operations.</p>
        <p>If you have any questions, please don't hesitate to contact support.</p>
        <br>
        <p>Best regards,<br>C-FWMS Team</p>
      </div>
    `;

    return await this.sendEmail(user.email, subject, html);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const subject = 'Password Reset Request';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2196F3;">Password Reset Request</h2>
        <p>Hi ${user.name || 'there'},</p>
        <p>You requested to reset your password. Click the button below to proceed:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #2196F3; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <br>
        <p>Best regards,<br>C-FWMS Team</p>
      </div>
    `;

    return await this.sendEmail(user.email, subject, html);
  }

  /**
   * Send low inventory alert
   */
  async sendLowInventoryAlert(inventory, recipients) {
    const subject = `Low Inventory Alert: ${inventory.name}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #FF9800;">⚠️ Low Inventory Alert</h2>
        <p>The following item is running low:</p>
        <div style="background-color: #FFF3E0; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Item:</strong> ${inventory.name}</p>
          <p><strong>Current Quantity:</strong> ${inventory.quantity} ${inventory.unit}</p>
          <p><strong>Minimum Required:</strong> ${inventory.minimumQuantity || 'Not set'} ${inventory.unit}</p>
        </div>
        <p>Please reorder this item to avoid stockouts.</p>
        <br>
        <p>Best regards,<br>C-FWMS Team</p>
      </div>
    `;

    // Send to multiple recipients
    const promises = recipients.map(email => this.sendEmail(email, subject, html));
    return await Promise.all(promises);
  }

  /**
   * Send high waste alert
   */
  async sendHighWasteAlert(wasteData, recipients) {
    const subject = 'High Food Waste Alert';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #F44336;">🚨 High Food Waste Alert</h2>
        <p>Unusually high food waste has been detected:</p>
        <div style="background-color: #FFEBEE; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Date:</strong> ${new Date(wasteData.date).toLocaleDateString()}</p>
          <p><strong>Total Waste:</strong> ${wasteData.totalWaste} kg</p>
          <p><strong>Primary Source:</strong> ${wasteData.source || 'Various'}</p>
        </div>
        <p>Please review the waste records and take appropriate action to reduce food waste.</p>
        <br>
        <p>Best regards,<br>C-FWMS Team</p>
      </div>
    `;

    const promises = recipients.map(email => this.sendEmail(email, subject, html));
    return await Promise.all(promises);
  }

  /**
   * Send daily summary report
   */
  async sendDailySummaryReport(summary, recipients) {
    const subject = `Daily Summary Report - ${new Date().toLocaleDateString()}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">📊 Daily Summary Report</h2>
        <p>Here's your daily summary for ${new Date().toLocaleDateString()}:</p>
        <div style="background-color: #F5F5F5; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Meals Prepared:</strong> ${summary.mealsPrepared || 0}</p>
          <p><strong>Meals Consumed:</strong> ${summary.mealsConsumed || 0}</p>
          <p><strong>Food Waste:</strong> ${summary.foodWaste || 0} kg</p>
          <p><strong>Waste Percentage:</strong> ${summary.wastePercentage || 0}%</p>
          <p><strong>Low Stock Items:</strong> ${summary.lowStockItems || 0}</p>
        </div>
        <p>Access the full report in the dashboard for more details.</p>
        <br>
        <p>Best regards,<br>C-FWMS Team</p>
      </div>
    `;

    const promises = recipients.map(email => this.sendEmail(email, subject, html));
    return await Promise.all(promises);
  }

  /**
   * Send OTP verification email
   */
  async sendOTPVerification(email, name, otp) {
    const subject = 'Verify Your Email - C-FWMS';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background: linear-gradient(135deg, #06b6d4 0%, #14b8a6 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">📧 Email Verification</h1>
        </div>
        
        <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
          <p style="color: #666; font-size: 16px; line-height: 1.6;">
            Welcome to C-FWMS (Canteen Food Waste Management System). To complete your registration, please verify your email address.
          </p>
          
          <div style="background: linear-gradient(135deg, #06b6d4 0%, #14b8a6 100%); padding: 20px; border-radius: 8px; text-align: center; margin: 30px 0;">
            <p style="color: white; margin: 0 0 10px 0; font-size: 14px;">Your verification code is:</p>
            <div style="background-color: white; padding: 15px 30px; border-radius: 8px; display: inline-block;">
              <span style="font-size: 32px; font-weight: bold; color: #06b6d4; letter-spacing: 8px;">${otp}</span>
            </div>
          </div>
          
          <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              ⚠️ This code will expire in <strong>10 minutes</strong>. Do not share this code with anyone.
            </p>
          </div>
          
          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            If you didn't request this verification, please ignore this email.
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          
          <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
            C-FWMS - Canteen Food Waste Management System<br>
            Reducing waste, optimizing operations
          </p>
        </div>
      </div>
    `;

    const text = `Hello ${name}!\n\nYour verification code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this verification, please ignore this email.\n\nBest regards,\nC-FWMS Team`;

    return await this.sendEmail(email, subject, html, text);
  }

  /**
   * Verify email configuration
   */
  async verifyConnection() {
    if (!this.initialized) {
      return { success: false, message: 'Email service not initialized' };
    }

    try {
      await this.transporter.verify();
      return { success: true, message: 'Email service is ready' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

// Export singleton instance
module.exports = new EmailService();
