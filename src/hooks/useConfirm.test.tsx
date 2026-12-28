import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import { logIn } from "../test/token";
import { renderPage } from "../test/renderPage";
import MembersPage from "../pages/MembersPage";
import ProjectsPage from "../pages/ProjectsPage";
import WorkspacePage from "../pages/WorkspacePage";

beforeEach(() => {
  logIn();
});

// The page, its button, the question, and the button that confirms
test.each([
  ["project", "/workspace/:workspaceId/projects", <ProjectsPage />, "Delete", "Delete FakeProject1?", "Delete project"],
  ["workspace", "/workspace", <WorkspacePage />, "Delete", "Delete FakeWorkspace1?", "Delete workspace"],
  ["issue", "/workspace/:workspaceId/projects/:id/issues", null, "Delete issue 1", "Delete FakeTitle?", "Delete issue"],
  ["comment", "/issues/:id", null, "Delete comment by Ivan", "Delete the comment by Ivan?", "Delete comment"],
  ["member", "/workspace/:workspaceId/members", <MembersPage />, "Remove", "Remove Marko?", "Remove member"],
])("a %s is only deleted after the question", async (_, path, page, button, question, confirm) => {
  const deleted = vi.fn();
  server.use(
    http.delete("*/api/*", () => {
      deleted();
      return HttpResponse.json({});
    }),
  );
  const address = path.replace(/:\w+/g, "1");
  if (page === null) renderPage(address); // needs the frame
  else render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path={path} element={page} />
      </Routes>
    </MemoryRouter>,
  );
  const user = userEvent.setup();

  await user.click((await screen.findAllByRole("button", { name: button }))[0]);
  expect(screen.getByRole("dialog", { name: question })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(deleted).not.toHaveBeenCalled();

  await user.click(screen.getAllByRole("button", { name: button })[0]);
  await user.click(screen.getByRole("button", { name: confirm }));
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(deleted).toHaveBeenCalledTimes(1);
});
