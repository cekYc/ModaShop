import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Req() req: any) {
    return this.cartService.getCart(req.user.sub);
  }

  @Post('add')
  addItem(@Req() req: any, @Body() addToCartDto: AddToCartDto) {
    return this.cartService.addItem(
      req.user.sub,
      addToCartDto.variantId,
      addToCartDto.quantity,
    );
  }

  @Put('item/:id')
  updateItemQuantity(
    @Req() req: any,
    @Param('id') id: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemQuantity(
      req.user.sub,
      id,
      updateCartItemDto.quantity,
    );
  }

  @Delete('item/:id')
  removeItem(@Req() req: any, @Param('id') id: string) {
    return this.cartService.removeItem(req.user.sub, id);
  }

  @Delete('clear')
  clearCart(@Req() req: any) {
    return this.cartService.clearCart(req.user.sub);
  }
}
