import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class WebhookGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    
    // Webhook signature header'ini al
    const signature = request.headers['x-webhook-signature'];
    
    if (!signature) {
      throw new UnauthorizedException('Webhook signature eksik');
    }
    
    // Webhook secret'i config'den al
    const webhookSecret = this.configService.get('WEBHOOK_SECRET') || 'default-webhook-secret-change-in-prod';
    
    // Request body'den HMAC hesapla
    const body = JSON.stringify(request.body);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');
    
    // Timing-safe karsilastirma (timing attack onleme)
    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
    
    if (!isValid) {
      throw new UnauthorizedException('Gecersiz webhook signature');
    }
    
    return true;
  }
}
