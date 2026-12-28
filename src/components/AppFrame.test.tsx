import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import App from "../App";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() }, Toaster: () => null }));
vi.mock("sockjs-client", () => ({ default: class {} }));
vi.mock("@stomp/stompjs", () => ({ Client: class { activate() {} deactivate() {} } }));

const open = (path: string) => {
  window.history.pushState({}, "", path);
  render(<App />);
};
const nav = (name: string) => screen.getByRole("navigation", { name });
const links = (name: string) => within(nav(name)).getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]);

beforeEach(() => {
  logIn();
  server.use(
    http.get("*/api/workspace/:id", ({ params }) =>
      params.id === "404"
        ? HttpResponse.text("Workspace not found", { status: 404 })
        : HttpResponse.json({ id: Number(params.id), name: "Shop", owner: { id: 1, username: "Ivan" }, members: [], projects: [{ id: 1, name: "New site" }] })),
    http.get("*/api/notifications", () =>
      HttpResponse.json([
        { id: 1, message: "Old one", issueId: null, workspaceId: 7, isRead: true },
        { id: 2, message: "Marko assigned you an issue", issueId: 5, workspaceId: null, isRead: false },
        { id: 3, message: "Ana added you to: Shop", issueId: null, workspaceId: 7, isRead: false },
      ])),
    http.put("*/api/notifications/:id/read", () => HttpResponse.json({})),
  );
});

describe("the sidebar", () => {
  test("shows the pages of the workspace, and the project only inside it", async () => {
    open("/workspace/7/projects");

    expect(await screen.findByRole("link", { name: "Shop" })).toHaveAttribute("href", "/workspace/7/dashboard");
    expect(links("Workspace")).toEqual([
      ["Dashboard", "/workspace/7/dashboard"],
      ["Projects", "/workspace/7/projects"],
      ["Members", "/workspace/7/members"],
      ["Settings", "/workspace/7/settings"],
    ]);
    expect(links("Account")).toEqual([["Workspaces", "/workspace"], ["Profile", "/profile/1"]]);
    expect(within(nav("Workspace")).getByRole("link", { current: "page" })).toHaveTextContent("Projects");
    expect(screen.queryByRole("navigation", { name: "New site" })).not.toBeInTheDocument();
  });

  test.each(["/workspace/7/projects/1/issues", "/workspace/7/projects/1/board", "/issues/5"])("shows the project on %s", async (path) => {
    open(path);
    expect(within(await screen.findByRole("navigation", { name: "New site" })).getByRole("link", { name: "Issues" }))
      .toHaveAttribute("href", "/workspace/7/projects/1/issues");
  });

  test("shows the admin panel to admins", async () => {
    logIn({ roles: "ADMIN" });
    open("/workspace");
    expect(links("Account")).toContainEqual(["Admin panel", "/admin/audit-logs"]);
  });

  test("keeps the last workspace on pages outside it", async () => {
    localStorage.setItem("workspaceId", "7");
    open("/profile/1");
    expect(await screen.findByRole("link", { name: "Shop" })).toBeInTheDocument();
  });

  test("forgets a workspace that is gone", async () => {
    localStorage.setItem("workspaceId", "404");
    open("/workspace");
    await waitFor(() => expect(within(nav("Workspace")).queryByRole("link")).not.toBeInTheDocument());
    expect(screen.getByRole("link", { name: "Jira clone" })).toHaveAttribute("href", "/workspace");
    expect(localStorage.getItem("workspaceId")).toBeNull();
  });

  test("forgets a workspace when it is deleted", async () => {
    server.use(http.delete("*/api/workspace/1", () => HttpResponse.json({})));
    localStorage.setItem("workspaceId", "1");
    open("/workspace/1/settings");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Delete this workspace" }));
    await user.click(screen.getByRole("button", { name: "Delete workspace" }));
    await waitFor(() => expect(within(nav("Workspace")).queryByRole("link")).not.toBeInTheDocument());
  });

  test("logs out", async () => {
    open("/workspace");
    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(screen.getByRole("heading", { name: "Log in to your workspace" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });
});

describe("the notifications", () => {
  const openMenu = async () => {
    open("/workspace/7/projects");
    const user = userEvent.setup();
    const button = await screen.findByRole("button", { name: /Notifications.*2 unread/ });
    await user.click(button);
    return { user, button };
  };
  const menu = () => screen.queryByRole("region", { name: "Notifications" });

  test("open newest first", async () => {
    const { button } = await openMenu();
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(within(menu()!).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Mark all as read", "Ana added you to: Shop (unread)", "Marko assigned you an issue (unread)", "Old one",
    ]);
  });

  test("close on Escape, and the focus goes back to the button", async () => {
    const { user, button } = await openMenu();
    expect(button).not.toHaveFocus();
    await user.keyboard("{Escape}");
    expect(menu()).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  test("close on a click outside, and on a second click on the button", async () => {
    const { user, button } = await openMenu();
    await user.click(screen.getByRole("heading", { name: "Projects" }));
    expect(menu()).not.toBeInTheDocument();
    await user.click(button);
    expect(menu()).toBeInTheDocument();
    await user.click(button);
    expect(menu()).not.toBeInTheDocument();
  });

  test("open the issue with only the keyboard", async () => {
    const { user } = await openMenu();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(window.location.pathname).toBe("/issues/5");
    expect(menu()).not.toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /Notifications.*1 unread/ })).toBeInTheDocument();
  });

  test("can all be marked as read", async () => {
    const { user } = await openMenu();
    await user.click(screen.getByRole("button", { name: "Mark all as read" }));
    await waitFor(() => expect(screen.queryByText(/unread/)).not.toBeInTheDocument());
    expect(menu()).toBeInTheDocument();
  });
});

describe("an unknown address", () => {
  test("links back to the workspaces", async () => {
    open("/nothing/here");
    expect(screen.getByText("This page does not exist")).toBeInTheDocument();
    expect(nav("Account")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Back to workspaces" }));
    expect(window.location.pathname).toBe("/workspace");
  });

  test("links to the login without a login", () => {
    localStorage.clear();
    open("/nothing/here");
    expect(screen.getByRole("link", { name: "Go to login" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
