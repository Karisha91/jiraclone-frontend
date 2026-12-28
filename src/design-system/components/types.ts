/** The same values the API sends, so app data can be passed in unchanged. */
export type Status = 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export const STATUSES: Status[] = ['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
export const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const STATUS_LABEL: Record<Status, string> = { TO_DO: 'To do', IN_PROGRESS: 'In progress', IN_REVIEW: 'In review', DONE: 'Done' };
export const PRIORITY_LABEL: Record<Priority, string> = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' };

export interface Issue {
  id: number;
  title: string;
  status: Status;
  priority: Priority;
  assigneeUsername?: string | null;
  assigneeAvatarUrl?: string | null;
}
