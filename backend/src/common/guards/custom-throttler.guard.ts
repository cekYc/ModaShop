import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: ThrottlerRequest): Promise<string> {
    // req objesi Express Request
    const request = req as any;
    
    // X-Forwarded-For header'indan gercek IP'yi al
    const forwardedFor = request.headers?.['x-forwarded-for'];
    
    if (forwardedFor) {
      // Birden fazla proxy varsa ilk IP gercek client IP'si
      const ips = String(forwardedFor).split(',').map((ip: string) => ip.trim());
      return ips[0];
    }
    
    // X-Real-IP header'i (Nginx)
    const realIp = request.headers?.['x-real-ip'];
    if (realIp) {
      return String(realIp);
    }
    
    // Fallback: socket IP veya ips array
    return request.ip || request.ips?.[0] || request.connection?.remoteAddress || 'unknown';
  }
}
