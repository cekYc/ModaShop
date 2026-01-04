import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params?: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Number(params?.page) || 1;
    const limit = Number(params?.limit) || 12;
    const categoryId = params?.categoryId;
    const search = params?.search;
    const skip = (page - 1) * limit;

    const where: any = { isActive: true };

    if (categoryId) {
      // Alt kategorilerin ID'lerini de al
      const childCategories = await this.prisma.category.findMany({
        where: { parentId: categoryId },
        select: { id: true },
      });
      
      const categoryIds = [categoryId, ...childCategories.map(c => c.id)];
      where.categoryId = { in: categoryIds };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          images: { orderBy: { order: 'asc' }, take: 1 },
          variants: {
            where: { isActive: true },
            orderBy: { price: 'asc' },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          include: { parent: true },
        },
        images: { orderBy: { order: 'asc' } },
        variants: {
          where: { isActive: true },
          orderBy: [{ size: 'asc' }, { color: 'asc' }],
        },
      },
    });

    if (!product || !product.isActive) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    return product;
  }

  async findById(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        images: { orderBy: { order: 'asc' } },
        variants: true,
      },
    });
  }

  async create(createProductDto: CreateProductDto) {
    const { variants, ...productData } = createProductDto;

    return this.prisma.product.create({
      data: {
        ...productData,
        variants: variants
          ? {
              create: variants,
            }
          : undefined,
      },
      include: {
        variants: true,
        images: true,
      },
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const { variants, ...productData } = updateProductDto;

    return this.prisma.product.update({
      where: { id },
      data: productData,
      include: {
        variants: true,
        images: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async addVariant(productId: string, variantData: any) {
    return this.prisma.productVariant.create({
      data: {
        ...variantData,
        productId,
      },
    });
  }

  async updateVariant(variantId: string, variantData: any) {
    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: variantData,
    });
  }

  async deleteVariant(variantId: string) {
    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: { isActive: false },
    });
  }

  async addImage(productId: string, imageData: { url: string; alt?: string; order?: number }) {
    return this.prisma.productImage.create({
      data: {
        ...imageData,
        productId,
      },
    });
  }

  async deleteImage(imageId: string) {
    return this.prisma.productImage.delete({
      where: { id: imageId },
    });
  }
}
