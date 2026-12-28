import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AuditLogTable, Button, EmptyState, FilterTab, LoadingRows, PageHeader, Pagination, SearchField } from "../design-system/components";
import { useLoad } from "../hooks/useLoad";
import { ApiError } from "../services/api";
import { getAuditLogs, type AuditFilters, type AuditType } from "../services/AuditService";
import { formatTime } from "../utils/time";

const PAGE_SIZE = 20;
const TYPING_PAUSE = 300;
const TABS: { label: string; type?: AuditType }[] = [
  { label: "All" },
  { label: "Projects", type: "PROJECT" },
  { label: "Issues", type: "ISSUE" },
  { label: "Comments", type: "COMMENT" },
  { label: "Roles", type: "ROLE" },
];

function AuditLogsPage() {
  // Like the filters of the issues, they are in the address, so they survive a reload
  const [params, setParams] = useSearchParams();
  const type = TABS.find((tab) => tab.type === params.get("type"))?.type;
  const search = params.get("search") ?? "";
  const page = Math.max(0, Math.floor(Number(params.get("page")) || 1) - 1);
  const [text, setText] = useState(search);

  const { data, error, retry } = useLoad(useCallback(() => getAuditLogs(page, PAGE_SIZE, { type, search }), [page, type, search]));

  /** Any other filter starts again at the first page. */
  const change = (changes: AuditFilters & { page?: number }) => {
    const to = { type, search, page: 0, ...changes };
    const next = new URLSearchParams();
    if (to.type) next.set("type", to.type);
    if (to.search) next.set("search", to.search);
    if (to.page) next.set("page", String(to.page + 1));
    setParams(next, { replace: true });
  };

  // Asks the API after a pause, not at every key
  useEffect(() => {
    if (text.trim() === search) return;
    const timer = setTimeout(() => change({ search: text.trim() }), TYPING_PAUSE);
    return () => clearTimeout(timer);
  });

  // The address has a page that does not exist
  const lastPage = data ? Math.max(0, data.totalPages - 1) : page;
  useEffect(() => {
    if (page > lastPage) change({ page: lastPage });
  });

  const header = <PageHeader title="Admin panel" note="Audit logs" />;
  if (error instanceof ApiError && error.status === 403) {
    return <>{header}<EmptyState text="Only admins can open this page" /></>;
  }
  return (
    <>
      {header}
      <div className="jc-toolbar">
        {TABS.map((tab) => (
          <FilterTab key={tab.label} selected={tab.type === type} onSelect={() => change({ type: tab.type })}>{tab.label}</FilterTab>
        ))}
        <span className="jc-toolbar__search"><SearchField label="Search the audit logs" value={text} onChange={setText} /></span>
      </div>
      <div className="jc-list">
        {data ? (
          data.content.length === 0 && !type && !search ? (
            <EmptyState text="No log entries yet" />
          ) : (
            <AuditLogTable entries={data.content.map((log) => ({ ...log, time: formatTime(log.occurredAt) }))} />
          )
        ) : error ? (
          <EmptyState text="Could not load the audit logs" action={<Button onClick={retry}>Try again</Button>} />
        ) : (
          <LoadingRows rows={5} />
        )}
        {data && <Pagination page={page} totalPages={data.totalPages} onPage={(next) => change({ page: next })} />}
      </div>
    </>
  );
}

export default AuditLogsPage;
