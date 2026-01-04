import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // SHA-256 ile token'ı özetle (bcrypt'in 72 byte limitini aşmak için)
  private hashTokenWithSha256(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    return this.prisma.user.create({
      data,
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        addresses: true,
      },
    });
  }

  async updateRefreshToken(userId: string, refreshToken: string | null) {
    // Önce SHA-256 ile özetle, sonra bcrypt ile hash'le
    // Bu, bcrypt'in 72 byte limitini aşar ve tüm token'ı değerlendirir
    const hashedRefreshToken = refreshToken
      ? await bcrypt.hash(this.hashTokenWithSha256(refreshToken), 10)
      : null;

    return this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashedRefreshToken },
    });
  }

  // Refresh token doğrulama için helper metod
  async verifyRefreshToken(refreshToken: string, storedHash: string): Promise<boolean> {
    const tokenSha256 = this.hashTokenWithSha256(refreshToken);
    return bcrypt.compare(tokenSha256, storedHash);
  }

  async getAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });
  }

  async createAddress(userId: string, data: any) {
    if (data.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  async updateAddress(userId: string, addressId: string, data: any) {
    if (data.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.update({
      where: { id: addressId, userId },
      data,
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    return this.prisma.address.delete({
      where: { id: addressId, userId },
    });
  }
}
