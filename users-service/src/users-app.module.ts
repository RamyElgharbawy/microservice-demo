import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { UsersHandler } from "./users.handler";
import { UsersService } from "./users.service";
import { NotificationModule } from "notification-service/src/notifications-app.module";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "sqlite",
      database: "users.db",
      entities: [User],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([User]),
    NotificationModule,
  ],
  controllers: [UsersHandler],
  providers: [UsersService],
})
export class UsersAppModule {}
