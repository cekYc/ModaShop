import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Req() req: any) {
    const user = await this.usersService.findById(req.user.sub);
    if (user) {
      const { password, refreshToken, ...result } = user;
      return result;
    }
    return null;
  }

  @Get('addresses')
  getAddresses(@Req() req: any) {
    return this.usersService.getAddresses(req.user.sub);
  }

  @Post('addresses')
  createAddress(@Req() req: any, @Body() createAddressDto: CreateAddressDto) {
    return this.usersService.createAddress(req.user.sub, createAddressDto);
  }

  @Put('addresses/:id')
  updateAddress(
    @Req() req: any,
    @Param('id') id: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.usersService.updateAddress(req.user.sub, id, updateAddressDto);
  }

  @Delete('addresses/:id')
  deleteAddress(@Req() req: any, @Param('id') id: string) {
    return this.usersService.deleteAddress(req.user.sub, id);
  }
}
