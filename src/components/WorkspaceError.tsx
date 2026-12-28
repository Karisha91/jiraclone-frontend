import { Button, EmptyState } from "../design-system/components";
import { ApiError } from "../services/api";

interface WorkspaceErrorProps {
  error: unknown;
  /** What could not be loaded: "the projects". */
  what: string;
  onRetry: () => void;
}

/** For a page of a workspace that could not be loaded. */
function WorkspaceError({ error, what, onRetry }: WorkspaceErrorProps) {
  return error instanceof ApiError && error.status === 404 ? (
    <EmptyState text="This workspace does not exist, or you cannot open it" />
  ) : (
    <EmptyState text={`Could not load ${what}`} action={<Button onClick={onRetry}>Try again</Button>} />
  );
}

export default WorkspaceError;
