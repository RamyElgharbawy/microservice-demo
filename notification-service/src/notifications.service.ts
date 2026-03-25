import { Injectable } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import { SendEmailDto } from "notification-service/dto/send-email.dto";

@Injectable()
export class NotificationService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER || "your-email@gmail.com",
        pass: process.env.SMTP_PASS || "your-app-password",
      },
    });
  }

  async sendWelcomeEmail(sendEmailDto: SendEmailDto): Promise<boolean> {
    try {
      const { to, subject, content } = sendEmailDto;

      const mailOptions = {
        from: process.env.SMTP_FROM || '"Your App" <noreply@yourapp.com>',
        to,
        subject: subject || "Welcome to Our Platform!",
        html: this.getWelcomeEmailTemplate(content),
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Email sent: ${info.messageId} to: ${to}`);
      return true;
    } catch (error) {
      console.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }

  async sendEmail(sendEmailDto: SendEmailDto): Promise<boolean> {
    try {
      const { to, subject, content } = sendEmailDto;

      const mailOptions = {
        from: process.env.SMTP_FROM || '"Your App" <noreply@yourapp.com>',
        to,
        subject,
        html: content,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Email sent: ${info.messageId} to: ${to}`);
      return true;
    } catch (error) {
      console.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }

  private getWelcomeEmailTemplate(content: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome!</h1>
          </div>
          <div class="content">
            ${content}
          </div>
          <div class="footer">
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
