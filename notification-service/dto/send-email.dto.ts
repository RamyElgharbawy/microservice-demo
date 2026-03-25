import { IsEmail, IsNotEmpty, IsString, IsOptional } from "class-validator";

export class SendEmailDto {
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  template?: string;
}

export interface EmailData {
  to: string;
  subject: string;
  content: string;
  template?: string;
  userId?: string;
  timestamp?: Date;
}
