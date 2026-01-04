import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';
import { CustomThrottlerGuard } from './common/guards/custom-throttler.guard';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { UploadModule } from './upload/upload.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Rate Limiting - Brute force koruması
    ThrottlerModule.forRoot([{
      name: 'short',
      ttl: 1000,  // 1 saniye
      limit: 10,  // 1 saniyede max 10 istek
    }, {
      name: 'medium',
      ttl: 10000, // 10 saniye
      limit: 50,  // 10 saniyede max 50 istek
    }, {
      name: 'long',
      ttl: 60000, // 1 dakika
      limit: 100, // 1 dakikada max 100 istek
    }]),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    UploadModule,
    AdminModule,
  ],
  providers: [
    // Global rate limiting guard - Custom guard ile gercek IP aliniyor
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
})
export class AppModule {}
