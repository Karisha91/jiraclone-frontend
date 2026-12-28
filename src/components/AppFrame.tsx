import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useMatch, useNavigate, useOutletContext } from "react-router-dom";
import { AppShell, NotificationsMenu, Sidebar, type NavItem } from "../design-system/components";
import { useNotificationContext } from "../context/NotificationContext";
import { ApiError } from "../services/api";
import { getWorkspace, type Workspace } from "../services/WorkspaceService";
import { getUserIdFromToken, getUserRoleFromToken } from "../utils/auth";
import { clearSession, forgetWorkspace, saveWorkspaceId, useWorkspaceId } from "../utils/session";
import "./AppFrame.css";

const MENU_ID = "notifications-menu";

/** The project that a page belongs to, when its address does not say it. */
interface PagePlace {
  path: string;
  projectId: number;
}

/** For the issue page: tells the sidebar which project is open. Does nothing in a test without the frame. */
// eslint-disable-next-line react-refresh/only-export-components
export const useShowProject = () => useOutletContext<((place: PagePlace) => void) | undefined>();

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

  // Null when it does not exist, or when this person may not open it
  const [loaded, setLoaded] = useState<{ id: number; workspace: Workspace | null } | null>(null);
  useEffect(() => {
    if (!workspaceId) return;
    let outdated = false;
    getWorkspace(workspaceId)
      .then((workspace) => !outdated && setLoaded({ id: workspaceId, workspace }))
      .catch((error: unknown) => {
        // Other errors are shown by the page itself
        if (outdated || !(error instanceof ApiError) || error.status !== 404) return;
        setLoaded({ id: workspaceId, workspace: null });
        forgetWorkspace(workspaceId);
      });
    return () => {
      outdated = true;
    };
    // Also when a project is opened, because it can be newer than the list of projects
  }, [workspaceId, projectId]);
  const current = loaded?.id === workspaceId ? loaded : null;
  const hasWorkspace = workspaceId !== null && current?.workspace !== null;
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
                items={[...notifications].sort((a, b) => b.id - a.id).map(({ id, message, isRead }) => ({ id, message, read: isRead }))}
                onOpen={({ id }) => openNotification(id)}
                onReadAll={() => unread.forEach(({ id }) => markAsRead(id))}
                onClose={closeMenu}
              />
            </div>
          )}
        </>
      }
    >
      <Outlet context={setPlace} />
    </AppShell>
  );
}

export default AppFrame;
