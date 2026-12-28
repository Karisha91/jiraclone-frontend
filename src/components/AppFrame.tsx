import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { AppShell, NotificationsMenu, Sidebar, type NavItem } from "../design-system/components";
import { useNotificationContext } from "../context/NotificationContext";
import { ApiError } from "../services/api";
import { getWorkspace, type Workspace } from "../services/WorkspaceService";
import { getUserIdFromToken, getUserRoleFromToken } from "../utils/auth";
import { clearSession, forgetWorkspace, saveWorkspaceId, useWorkspaceId } from "../utils/session";
import { timeAgo } from "../utils/time";
import type { Frame, PagePlace } from "./frame";
import "./AppFrame.css";

const MENU_ID = "notifications-menu";

/** It does not exist, or this person may not open it. */
const isGone = (error: unknown) => error instanceof ApiError && error.status === 404;

/** The sidebar, the notifications and the panel around every page that needs a login. */
function AppFrame() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { notifications, markAsRead } = useNotificationContext();

  const addressWorkspaceId = Number(useMatch("/workspace/:workspaceId/*")?.params.workspaceId) || null;
  const addressProjectId = Number(useMatch("/workspace/:workspaceId/projects/:projectId/*")?.params.projectId) || null;
  const lastWorkspaceId = useWorkspaceId();
  const [place, setPlace] = useState<PagePlace | null>(null);
  const workspaceId = addressWorkspaceId ?? lastWorkspaceId;
  const projectId = addressProjectId ?? (place?.path === pathname ? place.projectId : null);

  // Pages without a workspace in their address, such as Profile, keep the last one in the sidebar
  useEffect(() => {
    if (addressWorkspaceId) saveWorkspaceId(addressWorkspaceId);
  }, [addressWorkspaceId]);

  const [loaded, setLoaded] = useState<{ id: number; workspace: Workspace | null; error?: unknown } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => {
    setLoaded((prev) => (prev?.workspace ? prev : null)); // Try again shows that it is loading
    setAttempt((n) => n + 1);
  }, []);
  const change = useCallback(
    (update: (workspace: Workspace) => Workspace) =>
      setLoaded((prev) => (prev?.workspace ? { ...prev, workspace: update(prev.workspace) } : prev)),
    [],
  );
  useEffect(() => {
    if (!workspaceId) return;
    let outdated = false;
    getWorkspace(workspaceId)
      .then((workspace) => !outdated && setLoaded({ id: workspaceId, workspace }))
      .catch((error: unknown) => {
        if (outdated) return;
        const gone = isGone(error);
        // When a reload fails for another reason, what is on the screen stays
        setLoaded((prev) => (!gone && prev?.id === workspaceId && prev.workspace ? prev : { id: workspaceId, workspace: null, error }));
        if (gone) forgetWorkspace(workspaceId);
      });
    return () => {
      outdated = true;
    };
    // Also when a project is opened, because it can be newer than the list of projects
  }, [workspaceId, projectId, attempt]);
  const current = loaded?.id === workspaceId ? loaded : null;
  const hasWorkspace = workspaceId !== null && !isGone(current?.error);
  const base = `/workspace/${workspaceId}`;

  // The menu belongs to the address it was opened on, so it closes when another page opens
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const menu = useRef<HTMLDivElement>(null);
  const closeMenu = () => {
    setMenuPath(null);
    document.querySelector<HTMLElement>(`[aria-controls="${MENU_ID}"]`)?.focus();
  };
  useEffect(() => {
    if (!menuOpen) return;
    menu.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      // The button in the sidebar closes the menu itself
      if (!menu.current?.contains(target) && !target.closest(`[aria-controls="${MENU_ID}"]`)) setMenuPath(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const openNotification = (id: number) => {
    const notification = notifications.find((n) => n.id === id);
    if (!notification) return;
    if (!notification.isRead) markAsRead(id);
    setMenuPath(null);
    if (notification.issueId) navigate(`/issues/${notification.issueId}`);
    else if (notification.workspaceId) navigate(`/workspace/${notification.workspaceId}/projects`);
  };

  const page = (icon: NavItem["icon"], label: string, href: string): NavItem => ({ icon, label, href, current: pathname === href });

  const unread = notifications.filter((n) => !n.isRead);
  const groups = [
    {
      label: "Workspace",
      items: [
        {
          icon: "inbox",
          label: "Notifications",
          unread: unread.length,
          onSelect: () => setMenuPath(menuOpen ? null : pathname),
          opens: { id: MENU_ID, open: menuOpen },
        } satisfies NavItem,
        ...(hasWorkspace
          ? [
              page("chart-bar", "Dashboard", `${base}/dashboard`),
              page("folder", "Projects", `${base}/projects`),
              page("users", "Members", `${base}/members`),
              page("settings", "Settings", `${base}/settings`),
            ]
          : []),
      ],
    },
  ];
  const project = current?.workspace?.projects.find((p) => p.id === projectId);
  // On a phone the sidebar is a bar that scrolls sideways (jsdom has no scrollIntoView)
  useEffect(() => {
    document.querySelector('.jc-sidebar [aria-current="page"]')?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [pathname, project?.id, hasWorkspace]);

  if (hasWorkspace && project) {
    const issues: NavItem = { icon: "layout-kanban", label: "Issues", href: `${base}/projects/${project.id}/issues`, current: true };
    groups.push({ label: project.name, showLabel: true, items: [issues] } as (typeof groups)[number]);
  }

  return (
    <AppShell
      sidebar={
        <>
          <Sidebar
            title={current?.workspace?.name ?? "Jira clone"}
            homeHref={hasWorkspace ? `${base}/dashboard` : "/workspace"}
            groups={groups}
            account={[
              page("briefcase", "Workspaces", "/workspace"),
              ...(getUserRoleFromToken() === "ADMIN" ? [page("history", "Admin panel", "/admin/audit-logs")] : []),
              page("user", "Profile", `/profile/${getUserIdFromToken()}`),
              { icon: "logout", label: "Log out", onSelect: clearSession }, // ProtectedRoute then opens the login page
            ]}
          />
          {menuOpen && (
            <div id={MENU_ID} ref={menu} tabIndex={-1} className="frame__menu">
              <NotificationsMenu
                items={[...notifications].sort((a, b) => b.id - a.id).map(({ id, message, isRead, createdAt }) => ({
                  id,
                  message,
                  read: isRead,
                  time: createdAt ? timeAgo(createdAt) : undefined,
                }))}
                onOpen={({ id }) => openNotification(id)}
                onReadAll={() => unread.forEach(({ id }) => markAsRead(id))}
                onClose={closeMenu}
              />
            </div>
          )}
        </>
      }
    >
      <Outlet context={{ workspace: current?.workspace ?? null, error: current?.error, reload, change, showProject: setPlace } satisfies Frame} />
    </AppShell>
  );
}

export default AppFrame;
