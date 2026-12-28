import { useState, type ReactNode } from "react";
import * as DS from "../design-system/components";
import type { Issue, Status } from "../design-system/components";
import "./DesignSystemPage.css";

/** Every component name. A new component without an example below is a type error. */
type ComponentName = {
  [Name in keyof typeof DS]: (typeof DS)[Name] extends (props: never) => ReactNode ? Name : never;
}[keyof typeof DS];

const LONG = "A very long title that keeps going, to see what happens when somebody writes a whole sentence, or two, instead of a name";

const ISSUES: Issue[] = [
  { id: 12, title: "Fix the login page", status: "TO_DO", priority: "CRITICAL", assigneeUsername: "Marko" },
  { id: 13, title: "Send an email when an issue is assigned", status: "IN_PROGRESS", priority: "HIGH", assigneeUsername: "Ana" },
  { id: 14, title: LONG, status: "IN_REVIEW", priority: "MEDIUM", assigneeUsername: null },
  { id: 15, title: "Write the readme", status: "DONE", priority: "LOW", assigneeUsername: "Ivan" },
];
const PEOPLE = [{ id: 1, username: "Ivan" }, { id: 2, username: "Marko" }, { id: 3, username: "Ana" }];
const HERE = "/design-system";
const ICONS: DS.IconName[] = [
  "inbox", "layout-kanban", "folder", "user", "users", "settings", "logout", "plus", "trash", "search", "history", "chart-bar",
  "chevron-right", "chevron-down", "x", "pencil", "crown", "dots", "briefcase",
];

const nothing = () => {};
const wide = (children: ReactNode) => <div className="ds__wide">{children}</div>;
const card = (children: ReactNode) => <div className="ds__card">{children}</div>;
const flow = (children: ReactNode) => <div className="ds__flow">{children}</div>;

/** Every component of the design system on one page, to compare with the pictures. Only in development. */
function DesignSystemPage() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("TO_DO");
  const [tab, setTab] = useState("All");
  const [page, setPage] = useState(0);
  const [asking, setAsking] = useState(false);

  // AppShell, Sidebar and PageHeader are the frame of this page
  const examples: Record<Exclude<ComponentName, "AppShell" | "Sidebar" | "PageHeader">, ReactNode> = {
    Button: flow(<>
      <DS.Button variant="primary" icon="plus">New issue</DS.Button>
      <DS.Button>Save</DS.Button>
      <DS.Button variant="quiet">Cancel</DS.Button>
      <DS.Button variant="danger">Delete project</DS.Button>
      <DS.Button disabled>Disabled</DS.Button>
    </>),
    IconButton: flow(<>
      <DS.IconButton icon="pencil" label="Edit issue 12" />
      <DS.IconButton icon="trash" label="Delete issue 12" />
    </>),
    Icon: flow(ICONS.map((name) => <DS.Icon key={name} name={name} />)),
    Logo: <DS.Logo />,
    Avatar: flow(<>
      <DS.Avatar name="Ivan" size={18} />
      <DS.Avatar name="Marko" />
      <DS.Avatar name="Ana" size={32} />
      <DS.Avatar name="Picture" src="/favicon.svg" size={32} />
      <DS.Avatar name="Jelena" size={64} />
      <DS.Avatar />
    </>),
    StatusMark: flow(DS.STATUSES.map((s) => <DS.StatusMark key={s} status={s} withLabel />)),
    PriorityBars: flow(DS.PRIORITIES.map((p) => <DS.PriorityBars key={p} priority={p} withLabel />)),
    CountBadge: flow(<>
      <DS.CountBadge count={3} label="unread" />
      <DS.CountBadge count={120} label="unread" />
    </>),
    FilterTab: flow(["All", "To do", "Done"].map((name) => (
      <DS.FilterTab key={name} selected={tab === name} onSelect={() => setTab(name)}>{name}</DS.FilterTab>
    )).concat(<DS.FilterTab key="link" selected={false} href={HERE}>A link</DS.FilterTab>)),
    SearchField: <DS.SearchField label="Search issues" value={text} onChange={setText} />,
    Select: (
      <DS.Select
        label="Status"
        value={status}
        mark={<DS.StatusMark status={status} />}
        onChange={(value) => setStatus(value as Status)}
        options={DS.STATUSES.map((value) => ({ value, label: DS.STATUS_LABEL[value] }))}
      />
    ),
    AssigneeSelect: <DS.AssigneeSelect label="Assignee" issue={ISSUES[0]} people={PEOPLE} onAssign={nothing} />,
    Field: card(<>
      <DS.Field label="Username" value={text} onChange={setText} hint="At least 3 letters" />
      <DS.Field label="Email" type="email" value="ivan@" onChange={nothing} error="Write the whole address, such as name@example.com" />
      <DS.Field label="Description" rows={3} value={text} onChange={setText} />
    </>),
    IssueCard: card(ISSUES.map((issue) => (
      <DS.IssueCard key={issue.id} issue={issue} href={HERE} onMove={nothing} dragging={issue.id === 13} />
    ))),
    BoardColumn: flow(<>
      {card(<DS.BoardColumn status="TO_DO" count={1} onAdd={nothing}><DS.IssueCard issue={ISSUES[0]} href={HERE} onMove={nothing} /></DS.BoardColumn>)}
      {card(<DS.BoardColumn status="DONE" count={0} dropTarget />)}
    </>),
    IssueForm: card(<DS.IssueForm onCreate={nothing} onCancel={nothing} />),
    IssueRow: wide(ISSUES.map((issue) => <DS.IssueRow key={issue.id} issue={issue} href={HERE} />)),
    IssueTable: wide(<DS.IssueTable issues={ISSUES} hrefFor={() => HERE} people={PEOPLE} onAssign={nothing} onDelete={nothing} />),
    Pagination: wide(<DS.Pagination page={page} totalPages={3} onPage={setPage} />),
    ProjectCard: card(<>
      <DS.ProjectCard name="Website relaunch" href={HERE} issues={ISSUES.map((issue) => issue.title)} onDelete={nothing} />
      <DS.ProjectCard name={LONG} href={HERE} issues={[]} />
    </>),
    WorkspaceCard: card(<>
      <DS.WorkspaceCard name="Bakery" description="The new website and the shop" href={HERE} members={3} />
      <DS.WorkspaceCard name={LONG} description={LONG} href={HERE} members={1} />
    </>),
    CreateForm: card(<DS.CreateForm what="project" onCreate={nothing} onCancel={nothing} />),
    ProjectRow: wide(<>
      <DS.ProjectRow name="Website relaunch" href={HERE} done={3} total={8} />
      <DS.ProjectRow name={LONG} href={HERE} done={0} total={0} />
    </>),
    MemberRow: wide(<>
      <DS.MemberRow username="Ivan" email="ivan@example.com" role="Owner" href={HERE} />
      <DS.MemberRow username="Marko" email="marko@example.com" role="Developer" href={HERE} onRemove={nothing} />
    </>),
    StatusSummary: wide(<DS.StatusSummary counts={{ TO_DO: 4, IN_PROGRESS: 3, IN_REVIEW: 1, DONE: 6 }} />),
    DetailsPanel: card(<DS.DetailsPanel rows={[
      { label: "Status", value: <DS.StatusMark status="IN_PROGRESS" withLabel /> },
      { label: "Priority", value: <DS.PriorityBars priority="HIGH" withLabel /> },
      { label: "Project", value: "Website relaunch" },
    ]} />),
    Comment: wide(<DS.Comment author="Marko" time="Dec 28, 11:14" onDelete={nothing}>This also happens on my phone.</DS.Comment>),
    CommentForm: wide(<DS.CommentForm onPost={async () => {}} />),
    NotificationsMenu: (
      <DS.NotificationsMenu
        items={[
          { id: 1, message: "Marko assigned you to Fix the login page", time: "5 minutes ago", read: false },
          { id: 2, message: "Ana commented on Write the readme", time: "Yesterday", read: true },
        ]}
        onOpen={nothing}
        onReadAll={nothing}
        onClose={nothing}
      />
    ),
    AuditLogTable: wide(<DS.AuditLogTable entries={[
      { id: 1, username: "Ivan", action: "ISSUE_CREATED", entityName: "Fix the login page", entityId: 12, time: "Dec 28, 11:32" },
      { id: 2, username: "Marko", action: "ISSUE_MOVED", entityName: LONG, entityId: 14, time: "Dec 28, 11:20" },
      { id: 3, username: "Ana", action: "PROJECT_DELETED", entityName: "Old website", entityId: 3, time: "Dec 27, 09:05" },
    ]} />),
    EmptyState: wide(<>
      <DS.EmptyState text="No projects yet" action={<DS.Button icon="plus">New project</DS.Button>} />
      <DS.EmptyState framed text="No issues" />
    </>),
    LoadingRows: wide(<>
      <DS.LoadingRows />
      <DS.LoadingRows rows={1} shape="card" />
    </>),
    ConfirmDialog: <>
      <DS.Button onClick={() => setAsking(true)}>Open the dialog</DS.Button>
      <DS.ConfirmDialog
        open={asking}
        title="Delete Website relaunch?"
        text="Its 8 issues and their comments are deleted too."
        confirmLabel="Delete project"
        onConfirm={() => setAsking(false)}
        onCancel={() => setAsking(false)}
      />
    </>,
  };

  return (
    <DS.AppShell
      sidebar={
        <DS.Sidebar
          title="Jira clone"
          homeHref={HERE}
          groups={[
            { label: "Personal", items: [{ icon: "inbox", label: "Notifications", onSelect: nothing, unread: 2 }] },
            {
              label: "Workspace",
              showLabel: true,
              items: [
                { icon: "chart-bar", label: "Components", href: HERE, current: true },
                { icon: "folder", label: "Projects", href: HERE },
                { icon: "users", label: "Members", href: HERE },
              ],
            },
          ]}
          account={[{ icon: "logout", label: "Log out", onSelect: nothing }]}
        />
      }
    >
      <DS.PageHeader title="Components" parent={{ label: "Design system", href: HERE }} note="Only in development" />
      <div className="ds">
        {Object.entries(examples).map(([name, example]) => (
          <section key={name} className="ds__item" aria-label={name}>
            <h2>{name}</h2>
            {example}
          </section>
        ))}
      </div>
    </DS.AppShell>
  );
}

export default DesignSystemPage;
