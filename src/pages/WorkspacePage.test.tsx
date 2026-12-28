import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const workspace = (id: number, name: string, members: { id: number; username: string }[] = []) => ({
  id, name, description: `About ${name}`, owner: { id: 1, username: "Ivan" }, members, projects: [],
});

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
});

test("shows the workspaces, oldest first, and counts the owner once", async () => {
  server.use(
    http.get("*/api/workspace", () =>
      HttpResponse.json([workspace(2, "Second", [{ id: 1, username: "Ivan" }, { id: 2, username: "Marko" }]), workspace(1, "First")])),
  );
  renderPage("/workspace");
  expect(await screen.findByRole("link", { name: "First" })).toHaveAttribute("href", "/workspace/1/dashboard");
  const cards = screen.getAllByRole("article").map((card) => card.textContent);
  expect(cards).toEqual(["FirstAbout First1 member", "SecondAbout Second2 members"]);
});

test("creates a workspace in the first card", async () => {
  let sent = {};
  server.use(
    http.post("*/api/workspace", async ({ request }) => {
      sent = (await request.json()) as object;
      return HttpResponse.json(workspace(3, "Bakery"));
    }),
  );
  renderPage("/workspace");
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "New workspace" }));
  await user.keyboard("{Enter}");
  expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Enter a name");
  expect(screen.getByLabelText("Description")).toHaveAccessibleDescription("Enter a description");
  await user.type(screen.getByLabelText("Name"), "Bakery");
  await user.type(screen.getByLabelText("Description"), "About Bakery{Enter}");
  expect(await screen.findByRole("link", { name: "Bakery" })).toBeInTheDocument();
  expect(sent).toEqual({ name: "Bakery", description: "About Bakery" });
});

test("shows the limit of the plan and keeps what was typed", async () => {
  const limit = "You have reached the maximum number of workspaces";
  server.use(http.post("*/api/workspace", () => HttpResponse.text(limit, { status: 403 })));
  renderPage("/workspace");
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "New workspace" }));
  await user.keyboard("Bakery{Tab}Text{Enter}");
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(limit));
  expect(within(screen.getByRole("form", { name: "New workspace" })).getByLabelText("Name")).toHaveValue("Bakery");
});

test("says when there are none, and can try again after an error", async () => {
  server.use(http.get("*/api/workspace", () => HttpResponse.error(), { once: true }), http.get("*/api/workspace", () => HttpResponse.json([])));
  renderPage("/workspace");
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText("No workspaces yet")).toBeInTheDocument();
});
