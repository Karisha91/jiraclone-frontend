import type { Issue, Status } from "../services/IssueService";

const GAP = 1000;

/** The cards of one column, from top to bottom. */
export const inColumn = (issues: Issue[], status: Status) =>
  issues.filter((issue) => issue.status === status).sort((a, b) => a.position - b.position);

/** Below the last card of a column. */
export function lastPosition(issues: Issue[], status: Status): number {
  const last = inColumn(issues, status).pop();
  return last ? last.position + GAP : GAP;
}

/**
 * Where a card lands when it is dropped on something: a column (its status) or another card (its id).
 * Null if it stays where it is.
 */
export function dropPlace(issues: Issue[], moved: Issue, over: string | number): { status: Status; position: number } | null {
  if (over === moved.id) return null;
  const others = issues.filter((issue) => issue.id !== moved.id);

  if (typeof over === "string") {
    const status = over as Status;
    const last = inColumn(issues, status).pop();
    return last?.id === moved.id ? null : { status, position: lastPosition(others, status) };
  }

  const target = others.find((issue) => issue.id === over);
  if (!target) return null;
  const column = inColumn(others, target.status);
  const index = column.indexOf(target);
  // Moving down in its own column, a card lands below the other one. Anywhere else above it.
  const movingDown = moved.status === target.status && moved.position < target.position;
  if (movingDown) {
    const next = column[index + 1];
    return { status: target.status, position: next ? (target.position + next.position) / 2 : target.position + GAP };
  }
  const previous = column[index - 1];
  return { status: target.status, position: previous ? (previous.position + target.position) / 2 : target.position / 2 };
}
