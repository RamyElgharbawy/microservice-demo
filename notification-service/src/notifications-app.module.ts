import { Module } from "@nestjs/common";
import { NotificationHandler } from "./notifications.handler";
import { NotificationService } from "./notifications.service";

@Module({
  controllers: [NotificationHandler],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
