import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const PATH = "/workspace/1/members";
const addForm = async () => {
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Add member" }));
  expect(screen.getByLabelText("Username")).toHaveFocus();
  return user;
};

beforeEach(() => {
  logIn();
});

test("shows the owner first, without a remove button, and the others by name", async () => {
  server.use(
    http.get("*/api/workspace/1", () =>
      HttpResponse.json({
        id: 1, name: "Shop", owner: { id: 1, username: "Ivan" }, projects: [],
        members: [{ id: 3, username: "Petar" }, { id: 2, username: "Marko" }],
      })),
  );
  renderPage(PATH);
  expect(await screen.findByText("Owner")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ivan" })).toHaveAttribute("href", "/profile/1");
  expect(screen.getAllByRole("button", { name: /^Remove/ }).map((button) => button.getAttribute("aria-label"))).toEqual(["Remove Marko", "Remove Petar"]);
});

test("a member can only look", async () => {
  logIn({ userId: 2, sub: "Marko" });
  renderPage(PATH);
  await screen.findByRole("link", { name: "Petar" });
  expect(screen.queryByRole("button", { name: /^Remove|Add member/ })).not.toBeInTheDocument();
});

test("adds a member", async () => {
  let sent = {};
  server.use(
    http.post("*/api/workspace/1/members", async ({ request }) => {
      sent = (await request.json()) as object;
      return HttpResponse.json({ id: 9, username: "Ana", avatarUrl: null });
    }),
  );
  const user = await addForm();
  await user.keyboard(" Ana {Enter}");
  expect(await screen.findByRole("link", { name: "Ana" })).toBeInTheDocument();
  expect(sent).toEqual({ username: "Ana" });
  expect(screen.queryByRole("form")).not.toBeInTheDocument();
});

test.each([
  ["Marko", 200, "Marko is already in this workspace"],
  ["Ivan", 200, "Ivan is already in this workspace"],
  ["Nobody", 404, "There is nobody called Nobody"],
  ["Ana", 403, "Ana already has the most workspaces that the Free plan allows"],
])("says under the field why %s cannot be added", async (name, status, message) => {
  server.use(http.post("*/api/workspace/1/members", () => HttpResponse.text("From the server", { status })));
  const user = await addForm();
  await user.keyboard(`${name}{Enter}`);
  await waitFor(() => expect(screen.getByLabelText("Username")).toHaveAccessibleDescription(message));
});

test("removes a member", async () => {
  server.use(http.delete("*/api/workspace/1/members", () => HttpResponse.json({})));
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Remove Marko" }));
  await user.click(screen.getByRole("button", { name: "Remove member" }));
  await waitFor(() => expect(screen.queryByRole("link", { name: "Marko" })).not.toBeInTheDocument());
  expect(screen.getByRole("link", { name: "Petar" })).toBeInTheDocument();
});

test("can try again after an error, but not when the workspace is gone", async () => {
  server.use(http.get("*/api/workspace/1", () => HttpResponse.error(), { once: true }));
  const { unmount } = renderPage(PATH);
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("link", { name: "Marko" })).toBeInTheDocument();
  unmount();

  server.use(http.get("*/api/workspace/1", () => HttpResponse.text("Workspace not found", { status: 404 })));
  renderPage(PATH);
  expect(await screen.findByText("This workspace does not exist, or you cannot open it")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
});
