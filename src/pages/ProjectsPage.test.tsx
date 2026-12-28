import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const PATH = "/workspace/1/projects";
const main = () => within(screen.getByRole("main"));

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
});

test("shows that it is loading, then the projects, oldest first", async () => {
  server.use(
    http.get("*/api/workspace/1/projects", () =>
      HttpResponse.json([{ id: 2, projectName: "Second", issues: [] }, { id: 1, projectName: "First", issues: [] }])),
  );
  renderPage(PATH);
  expect(screen.getByRole("heading", { name: "Projects" })).toBeInTheDocument();
  expect(screen.getByText("Loading")).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "First" })).toHaveAttribute("href", "/workspace/1/projects/1/issues");
  expect(main().getAllByRole("link").map((link) => link.textContent)).toEqual(["First", "Second"]);
  expect(screen.getAllByText("No issues yet")).toHaveLength(2);
});

test("a card shows the three newest issues", async () => {
  const issues = [2, 4, 1, 3].map((id) => ({ id, title: `Issue ${id}`, status: "TO_DO", priority: "LOW" }));
  server.use(http.get("*/api/workspace/1/projects", () => HttpResponse.json([{ id: 1, projectName: "First", issues }])));
  renderPage(PATH);
  await screen.findByText("First");
  expect(main().getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Issue 4", "Issue 3", "Issue 2"]);
});

test("creates a project in the first card", async () => {
  let sent = {};
  server.use(
    http.post("*/api/projects", async ({ request }) => {
      sent = (await request.json()) as object;
      return HttpResponse.json({ id: 3, projectName: "Support desk", description: "", workspaceId: 1, issues: [] });
    }),
  );
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "New project" }));
  expect(screen.getByLabelText("Name")).toHaveFocus();

  await user.keyboard(" ab {Enter}");
  expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Use at least 3 characters");
  expect(sent).toEqual({});

  await user.clear(screen.getByLabelText("Name"));
  await user.type(screen.getByLabelText("Name"), " Support desk ");
  await user.type(screen.getByLabelText("Description"), "For customers");
  await user.click(screen.getByRole("button", { name: "Create project" }));
  expect(await screen.findByRole("link", { name: "Support desk" })).toBeInTheDocument();
  expect(sent).toEqual({ projectName: "Support desk", description: "For customers", workspaceId: 1 });
  expect(screen.queryByRole("form")).not.toBeInTheDocument();
});

test("what was typed stays when creating fails, and Escape closes the form", async () => {
  server.use(http.post("*/api/projects", () => HttpResponse.error()));
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "New project" }));
  await user.keyboard("Support desk{Enter}");
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Could not reach the server. Try again."));
  expect(screen.getByLabelText("Name")).toHaveValue("Support desk");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("form")).not.toBeInTheDocument();
});

test("deletes a project", async () => {
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Delete FakeProject1" }));
  await user.click(screen.getByRole("button", { name: "Delete project" }));
  await waitFor(() => expect(screen.queryByText("FakeProject1")).not.toBeInTheDocument());
  expect(screen.getByText("FakeProject2")).toBeInTheDocument();
});

test("a member can neither create nor delete projects", async () => {
  logIn({ userId: 2, sub: "Marko" });
  renderPage(PATH);
  await screen.findByText("FakeProject1");
  await screen.findByRole("link", { name: "FakeWorkspace1" }); // the workspace is loaded
  expect(screen.queryByRole("button", { name: /New project|^Delete/ })).not.toBeInTheDocument();
});

test("says when there are no projects", async () => {
  server.use(http.get("*/api/workspace/1/projects", () => HttpResponse.json([])));
  renderPage(PATH);
  expect(await screen.findByText("No projects yet")).toBeInTheDocument();
});

test("can try again after an error, but not when the workspace is gone", async () => {
  server.use(http.get("*/api/workspace/1/projects", () => HttpResponse.error(), { once: true }));
  const { unmount } = renderPage(PATH);
  const button = await screen.findByRole("button", { name: "Try again" });
  expect(screen.getByText("Could not load the projects")).toBeInTheDocument();
  await userEvent.click(button);
  expect(await screen.findByText("FakeProject1")).toBeInTheDocument();
  unmount();

  server.use(http.get("*/api/workspace/1/projects", () => HttpResponse.text("Workspace not found", { status: 404 })));
  renderPage(PATH);
  expect(await screen.findByText("This workspace does not exist, or you cannot open it")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
});
