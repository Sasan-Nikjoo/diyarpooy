import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: Transporter;
  private readonly from: string;
  private readonly publicOrigin: string;

  constructor(@Inject(ConfigService) config: ConfigService) {
    this.from = config.getOrThrow<string>('MAIL_FROM');
    this.publicOrigin = config.getOrThrow<string>('PUBLIC_ORIGIN');
    const user = config.get<string>('SMTP_USER');
    const password = config.get<string>('SMTP_PASSWORD');

    this.transport = nodemailer.createTransport({
      host: config.getOrThrow<string>('SMTP_HOST'),
      port: config.getOrThrow<number>('SMTP_PORT'),
      secure: config.get<boolean>('SMTP_SECURE') ?? false,
      ...(user ? { auth: { user, pass: password ?? '' } } : {}),
    });
  }

  async sendVerification(email: string, token: string, locale: 'fa' | 'en'): Promise<void> {
    const path = locale === 'fa' ? '/fa/verify-email' : '/en/verify-email';
    const subject = locale === 'fa' ? 'تأیید ایمیل دیارپوی' : 'Verify your Diyarpooy email';
    const text =
      locale === 'fa'
        ? `برای تأیید ایمیل خود این لینک را باز کنید:\n${this.publicOrigin}${path}#token=${encodeURIComponent(token)}\n\nاین لینک ۲۴ ساعت اعتبار دارد.`
        : `Open this link to verify your email:\n${this.publicOrigin}${path}#token=${encodeURIComponent(token)}\n\nThis link is valid for 24 hours.`;
    await this.send(email, subject, text);
  }

  async sendPasswordReset(email: string, token: string, locale: 'fa' | 'en'): Promise<void> {
    const path = locale === 'fa' ? '/fa/reset-password' : '/en/reset-password';
    const subject = locale === 'fa' ? 'بازیابی رمز عبور دیارپوی' : 'Reset your Diyarpooy password';
    const text =
      locale === 'fa'
        ? `برای تعیین رمز عبور جدید این لینک را باز کنید:\n${this.publicOrigin}${path}#token=${encodeURIComponent(token)}\n\nاین لینک ۱۵ دقیقه اعتبار دارد.`
        : `Open this link to set a new password:\n${this.publicOrigin}${path}#token=${encodeURIComponent(token)}\n\nThis link is valid for 15 minutes.`;
    await this.send(email, subject, text);
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    await this.transport.sendMail({ from: this.from, to, subject, text });
    this.logger.log(`Mail sent: ${subject}`);
  }
}
