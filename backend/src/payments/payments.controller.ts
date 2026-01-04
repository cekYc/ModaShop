import { Controller, Post, Get, Body, Param, UseGuards, Req, Query, Headers, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('initiate/:orderId')
  initiatePayment(@Req() req: any, @Param('orderId') orderId: string) {
    return this.paymentsService.initiatePayment(req.user.sub, orderId);
  }

  @Get('simulate/:externalId')
  simulatePaymentPage(@Param('externalId') externalId: string) {
    return {
      message: 'Ödeme simülasyon sayfası',
      externalId,
      actions: {
        success: `/api/payments/simulate/${externalId}/complete?success=true`,
        fail: `/api/payments/simulate/${externalId}/complete?success=false`,
      },
    };
  }

  @Post('simulate/:externalId/complete')
  simulatePayment(
    @Param('externalId') externalId: string,
    @Query('success') success: string,
  ) {
    return this.paymentsService.simulatePayment(externalId, success !== 'false');
  }

  // Webhook endpoint - harici ödeme sağlayıcısından çağrılır
  // Signature verification ile korunuyor
  @Post('webhook')
  handleWebhook(
    @Headers('x-webhook-signature') signature: string,
    @Body()
    webhookData: {
      externalId: string;
      status: 'COMPLETED' | 'FAILED' | 'REFUNDED';
      timestamp: string;
    },
  ) {
    // Webhook signature dogrulama
    const webhookSecret = this.configService.get('WEBHOOK_SECRET') || 'default-webhook-secret-change-in-prod';
    const body = JSON.stringify(webhookData);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');
    
    // Signature yoksa veya eslesmiyorsa reddet
    if (!signature) {
      throw new UnauthorizedException('Webhook signature eksik');
    }
    
    try {
      const isValid = crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      );
      
      if (!isValid) {
        throw new UnauthorizedException('Gecersiz webhook signature');
      }
    } catch {
      throw new UnauthorizedException('Gecersiz webhook signature');
    }
    
    return this.paymentsService.handleWebhook(webhookData);
  }

  @UseGuards(JwtAuthGuard)
  @Get('status/:orderId')
  getPaymentStatus(@Req() req: any, @Param('orderId') orderId: string) {
    return this.paymentsService.getPaymentStatus(req.user.sub, orderId);
  }
}
