import { Controller, Logger } from "@nestjs/common";
import {
  MessagePattern,
  Payload,
  Ctx,
  RmqContext,
} from "@nestjs/microservices";
import { NotificationService } from "./notifications.service";
import { SendEmailDto } from "notification-service/dto/send-email.dto";
import { MSG } from "shared/message-patterns";

@Controller()
export class NotificationHandler {
  constructor(private readonly notificationService: NotificationService) {}

  @MessagePattern(MSG.NOTIFICATIONS_CREATE)
  async handleUserSignup(
    @Payload() data: SendEmailDto,
    @Ctx() context: RmqContext,
  ) {
    console.log(`Received user signup event for: ${data.to}`);

    try {
      // Acknowledge the message
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();

      // Send welcome email
      await this.notificationService.sendWelcomeEmail(data);

      // Acknowledge successful processing
      channel.ack(originalMsg);

      return { success: true, message: "Welcome email sent successfully" };
    } catch (error) {
      console.error(`Failed to process signup event: ${error.message}`);
      // Don't acknowledge, let it be retried
      throw error;
    }
  }

  @MessagePattern("email.send")
  async handleSendEmail(
    @Payload() data: SendEmailDto,
    @Ctx() context: RmqContext,
  ) {
    console.log(`Received send email request to: ${data.to}`);

    try {
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();

      await this.notificationService.sendEmail(data);

      channel.ack(originalMsg);

      return { success: true, message: "Email sent successfully" };
    } catch (error) {
      console.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }
}
