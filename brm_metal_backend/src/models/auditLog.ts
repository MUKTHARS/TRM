import { Prisma } from '@prisma/client';

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  userAgent?: string;
  details?: Prisma.JsonValue;
  createdAt: Date;
}
