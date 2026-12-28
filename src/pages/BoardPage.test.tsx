import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const PATH = "/workspace/7/projects/1/board";
const issue = (id: number, title: string, status: string, position: number, more = {}) =>
  ({ id, title, status, position, priority: "LOW", assigneeUsername: null, ...more });

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
  server.use(
    http.get("*/api/issues/1/board", () =>
      HttpResponse.json([
        issue(2, "Second", "TO_DO", 2000, { assigneeUsername: "Ivan" }),
        issue(1, "First", "TO_DO", 1000, { priority: "HIGH" }),
        issue(3, "Finished", "DONE", 1000),
      ])),
  );
});

const column = (name: string) => within(screen.getByRole("region", { name }));
const titles = (name: string) => column(name).queryAllByRole("link").map((link) => link.textContent);

test("shows the cards in their columns, in order", async () => {
  renderPage(PATH);
  await screen.findByText("First");
  expect(titles("To do")).toEqual(["First", "Second"]);
  expect(titles("Done")).toEqual(["Finished"]);
  expect(column("In review").getByText("No issues")).toBeInTheDocument();
  expect(screen.getByText("1 of 3 done")).toBeInTheDocument();
});

test("filters by priority and by my issues", async () => {
  renderPage(PATH);
  await screen.findByText("First");
  const user = userEvent.setup();
  await user.selectOptions(screen.getByRole("combobox", { name: "Priority" }), "High");
  expect(titles("To do")).toEqual(["First"]);
  await user.selectOptions(screen.getByRole("combobox", { name: "Priority" }), "Any priority");
  await user.click(screen.getByRole("button", { name: "My issues" }));
  expect(titles("To do")).toEqual(["Second"]);
  expect(screen.getByText("1 of 3 done")).toBeInTheDocument();
});

test("the button on a card moves it at once, to the end of the next column", async () => {
  let sent = {};
  let answer = () => {};
  server.use(
    http.patch("*/api/issues/1/move", async ({ request }) => {
      sent = (await request.json()) as object;
      await new Promise<void>((resolve) => (answer = resolve));
      return HttpResponse.json({});
    }),
  );
  renderPage(PATH);
  await userEvent.click(await screen.findByRole("button", { name: "Move issue 1 to In progress" }));
  expect(titles("In progress")).toEqual(["First"]);
  await waitFor(() => expect(sent).toEqual({ status: "IN_PROGRESS", position: 1000 }));
  answer();
});

test("a card goes back when it cannot be moved", async () => {
  server.use(http.patch("*/api/issues/1/move", () => HttpResponse.error()));
  renderPage(PATH);
  await userEvent.click(await screen.findByRole("button", { name: "Move issue 1 to In progress" }));
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Could not reach the server. Try again."));
  expect(titles("To do")).toEqual(["First", "Second"]);
});

test("creates an issue in the column, without asking for the status", async () => {
  let sent = {};
  server.use(
    http.post("*/api/issues", async ({ request }) => {
      sent = (await request.json()) as object;
      return HttpResponse.json(issue(9, "New one", "IN_REVIEW", 1000));
    }),
  );
  renderPage(`${PATH}?mine=true`);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Add issue to In review" }));
  expect(column("In review").queryByRole("combobox", { name: "Status" })).not.toBeInTheDocument();
  await user.keyboard("New one{Enter}");
  await waitFor(() => expect(titles("In review")).toEqual(["New one"])); // the filter would have hidden it
  expect(sent).toMatchObject({ title: "New one", status: "IN_REVIEW", projectId: 1 });
  expect(screen.queryByPlaceholderText("Issue title")).not.toBeInTheDocument();
});

test("New issue opens the form in To do, and Escape closes it", async () => {
  renderPage(PATH);
  await screen.findByText("First");
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "New issue" }));
  expect(column("To do").getByPlaceholderText("Issue title")).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(screen.queryByPlaceholderText("Issue title")).not.toBeInTheDocument();
});

test("can try again after an error", async () => {
  server.use(http.get("*/api/issues/1/board", () => HttpResponse.error(), { once: true }));
  renderPage(PATH);
  expect(await screen.findByText("Could not load the issues")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("First")).toBeInTheDocument();
});
