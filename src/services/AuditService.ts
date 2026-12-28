import { api } from "./api";
import type { PageResponse } from "./IssueService";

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

export type AuditType = "PROJECT" | "ISSUE" | "COMMENT" | "ROLE";

export interface AuditFilters {
  type?: AuditType;
  /** Looks in the user, the item, its ID and the action. */
  search?: string;
}

/** One page of the log, newest first. */
export const getAuditLogs = (page = 0, size = 20, { type, search }: AuditFilters = {}) => {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (type) query.set("type", type);
  if (search) query.set("search", search);
  return api<PageResponse<AuditLog>>(`/api/audit-logs?${query}`);
};
