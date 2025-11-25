/**
 * Test Email Service
 * Run with: node test-email.js
 */

require('dotenv').config();
const emailService = require('./src/services/emailService');

async function testEmailService() {
  console.log('🧪 Testing Email Service Configuration...\n');

  // Check environment variables
  console.log('📋 SMTP Configuration:');
  console.log('   Host:', process.env.SMTP_HOST);
  console.log('   Port:', process.env.SMTP_PORT);
  console.log('   User:', process.env.SMTP_USER);
  console.log('   Pass:', process.env.SMTP_PASS ? '***configured***' : '❌ NOT SET');
  console.log('');

  // Test connection
  console.log('🔌 Testing SMTP connection...');
  const connectionTest = await emailService.verifyConnection();
  
  if (connectionTest.success) {
    console.log('✅ SMTP connection successful!\n');
  } else {
    console.log('❌ SMTP connection failed:', connectionTest.message);
    console.log('\n💡 Common issues:');
    console.log('   - Gmail: Need App Password (not regular password)');
    console.log('   - Enable 2FA first: https://myaccount.google.com/security');
    console.log('   - Generate App Password: https://myaccount.google.com/apppasswords');
    console.log('   - Check firewall/antivirus blocking port 587');
    return;
  }

  // Test sending OTP email
  console.log('📧 Sending test OTP email...');
  try {
    const testEmail = process.env.SMTP_USER;
    const testName = 'Test User';
    const testOTP = '123456';

    const result = await emailService.sendOTPVerification(testEmail, testName, testOTP);
    
    if (result.success) {
      console.log('✅ Test email sent successfully!');
      console.log('   Message ID:', result.messageId);
      console.log('\n🎉 Email service is working properly!');
      console.log('📬 Check your inbox:', testEmail);
    } else {
      console.log('❌ Failed to send test email:', result.message);
    }
  } catch (error) {
    console.log('❌ Error sending test email:', error.message);
  }
}

testEmailService().catch(console.error);
