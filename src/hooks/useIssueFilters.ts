import { useSearchParams } from "react-router-dom";
import { PRIORITIES, STATUSES, type Priority, type Status } from "../design-system/components/types";

interface IssueFilters {
  status?: Status;
  priority?: Priority;
  mine: boolean;
  /** Starts at 0, like the API. In the address it starts at 1. */
  page: number;
}

/** The filters of the board and the list. They are in the address, so they survive a reload and the change of tab. */
export function useIssueFilters() {
  const [params, setParams] = useSearchParams();
  const filters: IssueFilters = {
    status: STATUSES.find((status) => status === params.get("status")),
    priority: PRIORITIES.find((priority) => priority === params.get("priority")),
    mine: params.get("mine") === "true",
    page: Math.max(0, Math.floor(Number(params.get("page")) || 1) - 1),
  };

  /** Any other filter starts again at the first page. */
  const change = (changes: Partial<IssueFilters>) => {
    const { status, priority, mine, page } = { ...filters, page: 0, ...changes };
    const next = new URLSearchParams();
    if (status) next.set("status", status);
    if (priority) next.set("priority", priority);
    if (mine) next.set("mine", "true");
    if (page) next.set("page", String(page + 1));
    setParams(next, { replace: true });
  };

  return { ...filters, change };
}
