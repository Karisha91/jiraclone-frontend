import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import { logIn } from "../test/token";
import DashboardPage from "./DashboardPage";
import IssuePage from "./IssuePage";
import IssuesPage from "./IssuesPage";

// The same addresses as in App.tsx. Any other address shows "No such page".
const Address = () => <p>Now at {useLocation().pathname}</p>;
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/issues/:id" element={<IssuePage />} />
        <Route path="/workspace/:workspaceId/dashboard" element={<DashboardPage />} />
        <Route path="/workspace/:workspaceId/projects" element={<Address />} />
        <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
        <Route path="/workspace/:workspaceId/projects/:id/board" element={<Address />} />
        <Route path="*" element={<p>No such page</p>} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  logIn();
});

test("Back to Issues opens the issues of the project", async () => {
  open("/issues/5");
  await userEvent.click(await screen.findByRole("button", { name: "Back to Issues" }));
  expect(await screen.findByRole("heading", { name: "Issues" })).toBeInTheDocument();
});

test.each(["Total Projects", "Total Issues"])("%s on the dashboard opens the projects", async (name) => {
  open("/workspace/7/dashboard");
  await userEvent.click(screen.getByRole("link", { name }));
  expect(screen.getByText("Now at /workspace/7/projects")).toBeInTheDocument();
});

test.each([
  ["Back to Projects", "/workspace/7/projects"],
  ["Board view", "/workspace/7/projects/3/board"],
])("%s works in a project without issues", async (name, address) => {
  server.use(
    http.get("*/api/issues/project/:id", () => HttpResponse.json({ content: [], totalPages: 0, totalElements: 0 })),
  );
  open("/workspace/7/projects/3/issues");
  await screen.findByText("No issues found. Add one below.");
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name }));
  expect(screen.getByText(`Now at ${address}`)).toBeInTheDocument();
});
