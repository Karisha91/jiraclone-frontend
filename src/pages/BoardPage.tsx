import { useCallback, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors,
  type Announcements, type DragEndEvent, type UniqueIdentifier,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import toast from "react-hot-toast";
import { BoardColumn, Button, EmptyState, IssueCard, IssueForm, LoadingRows, STATUS_LABEL, STATUSES, type NewIssue } from "../design-system/components";
import IssuesFrame from "../components/IssuesFrame";
import { useIssueFilters } from "../hooks/useIssueFilters";
import { useLoad } from "../hooks/useLoad";
import { errorMessage } from "../services/api";
import { createIssue, getIssuesByProjectIdForBoard, moveIssueToStatus, type Issue, type Status } from "../services/IssueService";
import { getUsernameFromToken } from "../utils/auth";
import { dropPlace, inColumn, lastPosition } from "../utils/board";
import "./BoardPage.css";

function DraggableCard({ issue, onMove }: { issue: Issue; onMove: (status: Status) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    attributes: { role: "group", roleDescription: "card you can drag" },
  });
  return (
    <div
      // The card itself starts a drag with Space or Enter. The link and the button on it keep their own keys.
      ref={(node) => {
        setNodeRef(node);
        setActivatorNodeRef(node);
      }}
      {...attributes}
      {...listeners}
      aria-label={`Issue ${issue.id}: ${issue.title}`}
      className={isDragging ? "board__card is-lifted" : "board__card"}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <IssueCard issue={issue} href={`/issues/${issue.id}`} onMove={onMove} />
    </div>
  );
}

/** The whole height under a column is a place to drop a card. */
function DropArea({ status, children }: { status: Status; children: ReactNode }) {
  const { setNodeRef } = useDroppable({ id: status });
  return <div ref={setNodeRef} className="board__drop">{children}</div>;
}

function BoardPage() {
  const projectId = Number(useParams<{ id: string }>().id);
  const { priority, mine, change } = useIssueFilters();
  const { data: issues, error, retry, setData } = useLoad(useCallback(() => getIssuesByProjectIdForBoard(projectId), [projectId]));
  const [active, setActive] = useState<Issue | null>(null);
  const [overStatus, setOverStatus] = useState<Status | null>(null);
  const [addingTo, setAddingTo] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);

  const sensors = useSensors(
    // After 6 px, or the link and the button on a card would get no clicks
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const all = issues ?? [];
  const username = getUsernameFromToken();
  const visible = all.filter((issue) => (!priority || issue.priority === priority) && (!mine || issue.assigneeUsername === username));

  /** Moves the card at once, and puts it back if the server refuses. */
  const move = async (issue: Issue, status: Status, position: number) => {
    const place = (to: Pick<Issue, "status" | "position">, onlyIf: (current: Issue) => boolean) =>
      setData((list) => list.map((item) => (item.id === issue.id && onlyIf(item) ? { ...item, ...to } : item)));
    place({ status, position }, () => true);
    try {
      await moveIssueToStatus(issue.id, status, position);
    } catch (error: unknown) {
      // Not if it was moved again in the meantime
      place({ status: issue.status, position: issue.position }, (current) => current.status === status && current.position === position);
      toast.error(errorMessage(error));
    }
  };

  const create = async (issue: NewIssue) => {
    setBusy(true);
    try {
      const created = await createIssue(issue.title, issue.description, issue.status, issue.priority, projectId);
      setData((list) => [...list, created]);
      setAddingTo(null);
      toast.success("Issue created");
      if (mine || (priority && priority !== created.priority)) change({ priority: undefined, mine: false }); // or it would be hidden
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const findIssue = (id: UniqueIdentifier) => all.find((issue) => issue.id === id);
  const statusOf = (id: UniqueIdentifier) => findIssue(id)?.status ?? (id as Status);

  const endDrag = () => {
    setActive(null);
    setOverStatus(null);
  };
  const onDragEnd = ({ active: dragged, over }: DragEndEvent) => {
    endDrag();
    const issue = findIssue(dragged.id);
    const place = issue && over && dropPlace(all, issue, over.id);
    if (place) move(issue, place.status, place.position);
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up issue ${active.id}.`,
    onDragOver: ({ active, over }) => over ? `Issue ${active.id} is over ${STATUS_LABEL[statusOf(over.id)]}.` : `Issue ${active.id} is not over a column.`,
    onDragEnd: ({ active, over }) => over ? `Issue ${active.id} was dropped in ${STATUS_LABEL[statusOf(over.id)]}.` : `Issue ${active.id} was put back.`,
    onDragCancel: ({ active }) => `Issue ${active.id} was put back.`,
  };

  return (
    <IssuesFrame
      view="board"
      counts={issues && { total: issues.length, done: issues.filter((issue) => issue.status === "DONE").length }}
      onNew={() => setAddingTo("TO_DO")}
    >
      {!issues && error ? (
        <EmptyState text="Could not load the issues" action={<Button onClick={retry}>Try again</Button>} />
      ) : !issues ? (
        <div className="jc-board">{STATUSES.map((status) => <LoadingRows key={status} rows={2} shape="card" />)}</div>
      ) : (
        <DndContext
          sensors={sensors}
          accessibility={{ announcements }}
          onDragStart={(event) => setActive(findIssue(event.active.id) ?? null)}
          onDragOver={({ over }) => setOverStatus(over && statusOf(over.id))}
          onDragEnd={onDragEnd}
          onDragCancel={endDrag}
        >
          <div className="jc-board">
            {STATUSES.map((status) => {
              const cards = inColumn(visible, status);
              return (
                <DropArea key={status} status={status}>
                  <BoardColumn
                    status={status}
                    count={cards.length}
                    onAdd={() => setAddingTo(status)}
                    dropTarget={overStatus === status && active?.status !== status}
                  >
                    {addingTo === status && <IssueForm key={status} status={status} busy={busy} onCreate={create} onCancel={() => setAddingTo(null)} />}
                    <SortableContext items={cards.map((issue) => issue.id)} strategy={verticalListSortingStrategy}>
                      {cards.map((issue) => (
                        <DraggableCard key={issue.id} issue={issue} onMove={(next) => move(issue, next, lastPosition(all, next))} />
                      ))}
                    </SortableContext>
                  </BoardColumn>
                </DropArea>
              );
            })}
          </div>
          <DragOverlay>{active && <IssueCard issue={active} href={`/issues/${active.id}`} onMove={() => {}} dragging />}</DragOverlay>
        </DndContext>
      )}
    </IssuesFrame>
  );
}

export default BoardPage;
