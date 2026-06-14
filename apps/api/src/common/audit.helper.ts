import { Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuditInterceptor {
  constructor(private auditService: AuditService) {}

  async log(userId: string | null, action: string, entity: string, entityId?: string, metadata?: object, ip?: string) {
    await this.auditService.create({
      userId: userId ?? undefined,
      action,
      entity,
      entityId,
      metadata,
      ipAddress: ip,
    });
  }
}
