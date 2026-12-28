import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

const PATH = "/workspace/1/dashboard";
const issue = (id: number, status: string, projectId: number, more = {}) =>
  ({ id, title: `Issue ${id}`, status, priority: "LOW", projectId, assigneeUsername: null, ...more });
const answer = (projects: object[], issues: object[]) =>
  server.use(
    http.get("*/api/workspace/1/projects", () => HttpResponse.json(projects)),
    http.get("*/api/workspace/1/issues", () => HttpResponse.json(issues)),
  );
const section = async (name: string) => within(await screen.findByRole("region", { name }));

beforeEach(() => {
  logIn();
});

test("greets, counts the issues by status and shows the progress of each project", async () => {
  answer(
    [{ id: 2, projectName: "Empty", issues: [] }, { id: 1, projectName: "Shop", issues: [] }],
    [issue(1, "TO_DO", 1), issue(2, "DONE", 1), issue(3, "DONE", 1), issue(4, "IN_REVIEW", 1)],
  );
  renderPage(PATH);
  expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  expect(screen.getByText("Loading")).toBeInTheDocument();
  const summary = await section("Issues by status");
  expect(summary.getAllByRole("definition").map((count) => count.textContent)).toEqual(["1", "0", "1", "2"]);
  expect(screen.getByText(/^Welcome back, Ivan\./)).toHaveTextContent("Welcome back, Ivan. 4 issues across 2 projects.");

  const projects = await section("Projects");
  expect(projects.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
    ["View all", "/workspace/1/projects"],
    ["Shop2 of 4 done", "/workspace/1/projects/1/issues"],
    ["EmptyNo issues", "/workspace/1/projects/2/issues"],
  ]);
});

test("shows at most five open issues of yours, the most urgent first", async () => {
  const mine = { assigneeUsername: "Ivan" };
  answer(
    [{ id: 1, projectName: "Shop", issues: [] }],
    [
      ...[1, 2, 3, 4, 5].map((id) => issue(id, "TO_DO", 1, mine)),
      issue(6, "IN_PROGRESS", 1, { ...mine, priority: "CRITICAL" }),
      issue(7, "DONE", 1, { ...mine, priority: "CRITICAL" }),
      issue(8, "TO_DO", 1, { assigneeUsername: "Marko", priority: "CRITICAL" }),
    ],
  );
  renderPage(PATH);
  const assigned = await section("Assigned to you");
  expect(assigned.getByText("6 open")).toBeInTheDocument();
  expect(assigned.getAllByRole("link").map((link) => link.getAttribute("href")))
    .toEqual([6, 5, 4, 3, 2].map((id) => `/issues/${id}`));
});

test("one of each is not written as many, and nothing assigned is said", async () => {
  answer([{ id: 1, projectName: "Shop", issues: [] }], [issue(1, "TO_DO", 1)]);
  renderPage(PATH);
  expect(await screen.findByText("1 issue across 1 project.")).toBeInTheDocument();
  expect((await section("Assigned to you")).getByText("No open issues")).toBeInTheDocument();
});

test("without projects, New project opens the form on the projects page", async () => {
  answer([], []);
  renderPage(PATH);
  await userEvent.click(await screen.findByRole("button", { name: "New project" }));
  expect(screen.getByTestId("address")).toHaveTextContent("/workspace/1/projects");
  expect(await screen.findByLabelText("Name")).toHaveFocus();
});

test("a member without projects gets no button that would fail", async () => {
  logIn({ userId: 2, sub: "Marko" });
  answer([], []);
  renderPage(PATH);
  expect(await screen.findByText("No projects yet")).toBeInTheDocument();
  await screen.findByRole("link", { name: "FakeWorkspace1" });
  expect(screen.queryByRole("button", { name: "New project" })).not.toBeInTheDocument();
});

test("can try again after an error", async () => {
  server.use(http.get("*/api/workspace/1/issues", () => HttpResponse.error(), { once: true }));
  renderPage(PATH);
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText("4 issues across 2 projects.")).toBeInTheDocument();
});
