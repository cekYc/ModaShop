import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ProductsService } from '../products/products.service';
import { CategoriesService } from '../categories/categories.service';
import { OrdersService } from '../orders/orders.service';
import { CreateProductDto } from '../products/dto/create-product.dto';
import { UpdateProductDto } from '../products/dto/update-product.dto';
import { CreateVariantDto } from '../products/dto/create-variant.dto';
import { UpdateVariantDto } from '../products/dto/update-variant.dto';
import { CreateCategoryDto } from '../categories/dto/create-category.dto';
import { UpdateCategoryDto } from '../categories/dto/update-category.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly categoriesService: CategoriesService,
    private readonly ordersService: OrdersService,
  ) {}

  // Categories
  @Get('categories')
  getCategories() {
    return this.categoriesService.findAll();
  }

  @Get('categories/:id')
  getCategory(@Param('id') id: string) {
    return this.categoriesService.findById(id);
  }

  @Post('categories')
  createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Put('categories/:id')
  updateCategory(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.categoriesService.delete(id);
  }

  // Products
  @Get('products')
  getProducts(
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.productsService.findAll({ categoryId, search, page, limit });
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.productsService.findById(id);
  }

  @Post('products')
  createProduct(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Put('products/:id')
  updateProduct(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.productsService.delete(id);
  }

  // Variants
  @Post('products/:productId/variants')
  addVariant(@Param('productId') productId: string, @Body() createVariantDto: CreateVariantDto) {
    return this.productsService.addVariant(productId, createVariantDto);
  }

  @Put('variants/:id')
  updateVariant(@Param('id') id: string, @Body() updateVariantDto: UpdateVariantDto) {
    return this.productsService.updateVariant(id, updateVariantDto);
  }

  @Delete('variants/:id')
  deleteVariant(@Param('id') id: string) {
    return this.productsService.deleteVariant(id);
  }

  // Product Images
  @Post('products/:productId/images')
  addImage(
    @Param('productId') productId: string,
    @Body() imageData: { url: string; alt?: string; order?: number },
  ) {
    return this.productsService.addImage(productId, imageData);
  }

  @Delete('images/:id')
  deleteImage(@Param('id') id: string) {
    return this.productsService.deleteImage(id);
  }

  // Orders
  @Get('orders')
  getOrders(
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.ordersService.findAll({ status, page, limit });
  }

  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  @Put('orders/:id/status')
  updateOrderStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.ordersService.updateStatus(id, status);
  }
}
