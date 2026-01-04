import {
  Controller,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

// Magic bytes ile gerçek dosya tipini doğrula
const imageMagicBytes = {
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  gif: [0x47, 0x49, 0x46],
  webp: [0x52, 0x49, 0x46, 0x46], // RIFF header
};

function validateImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  
  // JPEG
  if (
    buffer[0] === imageMagicBytes.jpeg[0] &&
    buffer[1] === imageMagicBytes.jpeg[1] &&
    buffer[2] === imageMagicBytes.jpeg[2]
  ) {
    return true;
  }
  // PNG
  if (
    buffer[0] === imageMagicBytes.png[0] &&
    buffer[1] === imageMagicBytes.png[1] &&
    buffer[2] === imageMagicBytes.png[2] &&
    buffer[3] === imageMagicBytes.png[3]
  ) {
    return true;
  }
  // GIF
  if (
    buffer[0] === imageMagicBytes.gif[0] &&
    buffer[1] === imageMagicBytes.gif[1] &&
    buffer[2] === imageMagicBytes.gif[2]
  ) {
    return true;
  }
  // WEBP (RIFF + WEBP)
  if (
    buffer[0] === imageMagicBytes.webp[0] &&
    buffer[1] === imageMagicBytes.webp[1] &&
    buffer[2] === imageMagicBytes.webp[2] &&
    buffer[3] === imageMagicBytes.webp[3] &&
    buffer[8] === 0x57 && // W
    buffer[9] === 0x45 && // E
    buffer[10] === 0x42 && // B
    buffer[11] === 0x50 // P
  ) {
    return true;
  }
  return false;
}

@Controller('upload')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Dosya yüklenmedi');
    }

    // Magic bytes kontrolü - MIME spoofing'e karşı koruma
    const filePath = path.join('./uploads', file.filename);
    const buffer = fs.readFileSync(filePath);
    
    if (!validateImageMagicBytes(buffer)) {
      // Sahte dosyayı sil
      fs.unlinkSync(filePath);
      throw new BadRequestException('Geçersiz resim dosyası - dosya içeriği resim formatında değil');
    }

    return {
      filename: file.filename,
      url: this.uploadService.getFileUrl(file.filename),
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  @Delete(':filename')
  @Roles(Role.ADMIN)
  deleteFile(@Param('filename') filename: string) {
    const deleted = this.uploadService.deleteFile(filename);
    return { deleted };
  }
}
