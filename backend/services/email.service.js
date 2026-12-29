// Transactional email — invitations, reminders, result notifications.

const secrets = require("../config/secrets");
const features = require("../config/features");

function loadNodemailer() {
  try {
    return require("nodemailer");
  } catch {
    return null;
  }
}

const nodemailer = loadNodemailer();

class EmailService {
  constructor() {
    const { user, pass } = secrets.smtp();
    this.from = process.env.EMAIL_FROM || user;
    this.transporter =
      user && pass && nodemailer
        ? nodemailer.createTransport({ service: "gmail", auth: { user, pass } })
        : null;
  }

  async send(to, subject, html = "") {
    if (!features.enabled("emailNotifications") || !this.transporter) {
      return { success: false, delivered: false };
    }
    const info = await this.transporter.sendMail({ from: this.from, to, subject, html });
    return { success: true, messageId: info.messageId };
  }

  sendInterviewInvite(to) {
    return this.send(to, "Your interview invitation", "<p>Your interview is ready.</p>");
  }
  sendReminder(to) {
    return this.send(to, "Interview reminder", "<p>Reminder for your interview.</p>");
  }
  sendResults(to) {
    return this.send(to, "Your interview results", "<p>Your results are available.</p>");
  }
}

module.exports = new EmailService();
