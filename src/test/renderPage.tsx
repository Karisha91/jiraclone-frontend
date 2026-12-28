import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import AppFrame from "../components/AppFrame";
import BoardPage from "../pages/BoardPage";
import IssuePage from "../pages/IssuePage";
import IssuesPage from "../pages/IssuesPage";

const Address = () => {
  const { pathname, search } = useLocation();
  return <p data-testid="address">{pathname + search}</p>;
};

/** Opens an issue page, the board or the list inside the frame, as in App.tsx. */
export const renderPage = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Address />
      <Routes>
        <Route element={<AppFrame />}>
          <Route path="/issues/:id" element={<IssuePage />} />
          <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
          <Route path="/workspace/:workspaceId/projects/:id/board" element={<BoardPage />} />
          <Route path="*" element={null} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
