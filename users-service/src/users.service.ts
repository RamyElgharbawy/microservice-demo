import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    @Inject("NOTIFICATION_SERVICE")
    private notificationClient: ClientProxy,
    private readonly repo: Repository<User>,
  ) {}

  async create(data: { email: string; name: string }): Promise<User> {
    const existing = await this.repo.findOne({ where: { email: data.email } });
    if (existing)
      throw new ConflictException(`Email ${data.email} already in use`);

    const user = this.repo.create(data);
    const savedUser = await this.repo.save(user);

    // Send welcome email via notification service
    const emailData = {
      to: user.email,
      subject: "Welcome to Our Platform!",
      content: `
        <h2>Hello ${user.name || "User"}!</h2>
        <p>Thank you for signing up. We're excited to have you on board!</p>
        <p>You can now start exploring all the features we offer.</p>
        <p>If you have any questions, feel free to contact our support team.</p>
      `,
      template: "welcome",
    };

    // Send message to notification service
    this.notificationClient.send("user.signup.welcome", emailData).subscribe({
      next: (response) => {
        console.log("Welcome email sent:", response);
      },
      error: (error) => {
        console.error("Failed to send welcome email:", error);
      },
    });

    return savedUser;
  }

  async findAll(): Promise<User[]> {
    return this.repo.find();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async update(id: string, data: { name?: string }): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, data);
    return this.repo.save(user);
  }

  async deactivate(id: string): Promise<User> {
    const user = await this.findOne(id);
    user.isActive = false;
    return this.repo.save(user);
  }
}
