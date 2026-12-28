import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import AppFrame from "../components/AppFrame";
import AuditLogsPage from "../pages/AuditLogsPage";
import BoardPage from "../pages/BoardPage";
import DashboardPage from "../pages/DashboardPage";
import IssuePage from "../pages/IssuePage";
import IssuesPage from "../pages/IssuesPage";
import ProjectsPage from "../pages/ProjectsPage";

const Address = () => {
  const { pathname, search } = useLocation();
  return <p data-testid="address">{pathname + search}</p>;
};

/** Opens a finished page inside the frame, as in App.tsx. */
export const renderPage = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Address />
      <Routes>
        <Route element={<AppFrame />}>
          <Route path="/issues/:id" element={<IssuePage />} />
          <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
          <Route path="/workspace/:workspaceId/projects/:id/board" element={<BoardPage />} />
          <Route path="/workspace/:workspaceId/dashboard" element={<DashboardPage />} />
          <Route path="/workspace/:workspaceId/projects" element={<ProjectsPage />} />
          <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          <Route path="*" element={null} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
