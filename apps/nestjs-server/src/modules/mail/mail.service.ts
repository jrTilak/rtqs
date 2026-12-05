import { Inject, Injectable } from "@nestjs/common";
import nodemailer, { type SendMailOptions, type Transporter } from "nodemailer";
import { EnvService } from "@/modules/env/env.service.js";

export type MailMessage = Required<
  Pick<SendMailOptions, "subject" | "text" | "to">
>;

@Injectable()
export class MailService {
  private readonly transport: Transporter;

  constructor(@Inject(EnvService) env: EnvService) {
    this.transport = nodemailer.createTransport(env.get("SMTP_URL"), {
      from: { name: env.get("MAIL_FROM_NAME"), address: env.get("MAIL_FROM") },
    });
  }

  /**
   * Submits a message to the SMTP relay for one or more recipients.
   * @returns A promise that resolves to `true` when the relay accepts at least one recipient.
   * @throws If Nodemailer fails to submit the message.
   */
  async send({ to, subject, text }: MailMessage): Promise<true> {
    await this.transport.sendMail({ to: to, subject, text });
    return true;
  }
}
