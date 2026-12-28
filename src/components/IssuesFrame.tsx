import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { Button, FilterTab, PageHeader, PRIORITIES, PRIORITY_LABEL, PriorityBars, Select, type Priority } from "../design-system/components";
import { useIssueFilters } from "../hooks/useIssueFilters";
import { useFrame } from "./frame";

interface IssuesFrameProps {
  view: "board" | "issues";
  /** Of the whole project, without the filters. Unknown while it loads. */
  counts?: { done: number; total: number };
  onNew: () => void;
  /** Filters that only this view has. */
  filters?: ReactNode;
  children: ReactNode;
}

/** The header and the toolbar that the board and the list share. */
function IssuesFrame({ view, counts, onNew, filters, children }: IssuesFrameProps) {
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>();
  const { workspace } = useFrame();
  const { mine, priority, change } = useIssueFilters();
  const project = workspace?.projects.find((p) => p.id === Number(id));

  // Status and page mean nothing on the board
  const query = new URLSearchParams({ ...(priority && { priority }), ...(mine && { mine: "true" }) }).toString();
  const address = (to: IssuesFrameProps["view"]) =>
    `/workspace/${workspaceId}/projects/${id}/${to}${query && `?${query}`}`;

  return (
    <>
      <PageHeader title={project?.name ?? "Issues"} actions={<Button variant="primary" icon="plus" onClick={onNew}>New issue</Button>} />
      <div className="jc-toolbar">
        <FilterTab selected={view === "board"} href={address("board")}>Board</FilterTab>
        <FilterTab selected={view === "issues"} href={address("issues")}>List</FilterTab>
        <span className="jc-toolbar__line" />
        <FilterTab selected={mine} onSelect={() => change({ mine: !mine })}>My issues</FilterTab>
        {filters}
        <Select
          label="Priority"
          value={priority ?? ""}
          mark={priority && <PriorityBars priority={priority} />}
          onChange={(value) => change({ priority: (value || undefined) as Priority | undefined })}
          options={[{ value: "", label: "Any priority" }, ...PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))]}
        />
        {counts && <span className="jc-toolbar__end">{counts.done} of {counts.total} done</span>}
      </div>
      {children}
    </>
  );
}

export default IssuesFrame;
