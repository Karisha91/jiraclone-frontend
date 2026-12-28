import { api } from "./api";

export interface AuditLog {
  id: number;
  username: string;
  /** Such as ISSUE_CREATED. The backend can add new ones. */
  action: string;
  occurredAt: string;
  entityType: string;
  entityId: number;
  entityName: string;
}

export const getAuditLogs = () => api<AuditLog[]>("/api/audit-logs");
