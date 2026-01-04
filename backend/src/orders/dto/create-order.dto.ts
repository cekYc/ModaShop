import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  addressId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
