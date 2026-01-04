import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';

// Magic bytes ile gerçek dosya tipini doğrula
const imageMagicBytes = {
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  gif: [0x47, 0x49, 0x46],
  webp: [0x52, 0x49, 0x46, 0x46], // RIFF header, sonra WEBP
};

function validateImageMagicBytes(buffer: Buffer): boolean {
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

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          callback(null, uniqueName);
        },
      }),
      fileFilter: (req, file, callback) => {
        // 1. MIME type kontrolü
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          callback(new Error('Sadece resim dosyaları yüklenebilir'), false);
          return;
        }
        callback(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, { provide: 'VALIDATE_MAGIC_BYTES', useValue: validateImageMagicBytes }],
  exports: [UploadService],
})
export class UploadModule {}
