import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async initiatePayment(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException('Sipariş bulunamadı');
    }

    if (!order.payment) {
      throw new NotFoundException('Ödeme bilgisi bulunamadı');
    }

    if (order.payment.status !== 'PENDING') {
      throw new BadRequestException('Bu sipariş için ödeme işlemi zaten tamamlanmış');
    }

    // Fake payment provider simülasyonu
    const externalId = `PAY-${uuidv4()}`;

    await this.prisma.payment.update({
      where: { id: order.payment.id },
      data: { externalId },
    });

    // Simüle edilmiş ödeme URL'si döndür
    return {
      paymentId: order.payment.id,
      externalId,
      amount: order.payment.amount,
      paymentUrl: `/api/payments/simulate/${externalId}`,
    };
  }

  async simulatePayment(externalId: string, success: boolean = true) {
    const payment = await this.prisma.payment.findUnique({
      where: { externalId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Ödeme bulunamadı');
    }

    // Webhook'u simüle et
    return this.handleWebhook({
      externalId,
      status: success ? 'COMPLETED' : 'FAILED',
      timestamp: new Date().toISOString(),
    });
  }

  async handleWebhook(webhookData: {
    externalId: string;
    status: 'COMPLETED' | 'FAILED' | 'REFUNDED';
    timestamp: string;
  }) {
    const { externalId, status } = webhookData;

    // İdempotent kontrol
    const payment = await this.prisma.payment.findUnique({
      where: { externalId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Ödeme bulunamadı');
    }

    // Aynı duruma tekrar güncelleme yapılmasın (idempotent)
    if (payment.status === status) {
      return {
        message: 'Ödeme durumu zaten güncel',
        payment,
      };
    }

    // Tamamlanmış ödemeler tekrar değiştirilemez
    if (payment.status === 'COMPLETED' && status !== 'REFUNDED') {
      return {
        message: 'Tamamlanmış ödeme durumu değiştirilemez',
        payment,
      };
    }

    // Ödeme ve sipariş durumunu güncelle
    const updatedPayment = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status,
          paidAt: status === 'COMPLETED' ? new Date() : undefined,
        },
      });

      // Sipariş durumunu güncelle
      if (status === 'COMPLETED') {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: 'CONFIRMED' },
        });
      } else if (status === 'FAILED') {
        // Başarısız ödeme - stokları geri yükle
        const order = await tx.order.findUnique({
          where: { id: payment.orderId },
          include: { items: true },
        });

        if (order) {
          for (const item of order.items) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: {
                stock: { increment: item.quantity },
              },
            });
          }

          await tx.order.update({
            where: { id: payment.orderId },
            data: { status: 'CANCELLED' },
          });
        }
      } else if (status === 'REFUNDED') {
        // İade - stokları geri yükle
        const order = await tx.order.findUnique({
          where: { id: payment.orderId },
          include: { items: true },
        });

        if (order) {
          for (const item of order.items) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: {
                stock: { increment: item.quantity },
              },
            });
          }

          await tx.order.update({
            where: { id: payment.orderId },
            data: { status: 'CANCELLED' },
          });
        }
      }

      return updated;
    });

    return {
      message: 'Ödeme durumu güncellendi',
      payment: updatedPayment,
    };
  }

  async getPaymentStatus(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { payment: true },
    });

    if (!order || !order.payment) {
      throw new NotFoundException('Ödeme bilgisi bulunamadı');
    }

    return order.payment;
  }
}
