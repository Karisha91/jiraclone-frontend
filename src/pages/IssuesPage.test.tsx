import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const PATH = "/workspace/7/projects/1/issues";
const pageOf = (content: object[], totalElements = content.length) =>
  HttpResponse.json({ content, totalElements, totalPages: Math.ceil(totalElements / 10) });

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
});

test("shows that it is loading, then the issues", async () => {
  renderPage(PATH);
  expect(screen.getByText("Loading")).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "FakeTitle" })).toHaveAttribute("href", "/issues/1");
  expect(screen.queryByText("Loading")).not.toBeInTheDocument();
  expect(await screen.findByText("1 of 4 done")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "FakeProject" })).toBeInTheDocument();
});

test("says when there are no issues", async () => {
  server.use(http.get("*/api/issues/project/:id", () => pageOf([])));
  renderPage(PATH);
  expect(await screen.findByText("No issues yet")).toBeInTheDocument();
});

test("says when no issue matches the filters", async () => {
  server.use(http.get("*/api/issues/project/:id", () => pageOf([])));
  renderPage(`${PATH}?status=DONE`);
  expect(await screen.findByText("No matching issues")).toBeInTheDocument();
});

test("can try again after an error", async () => {
  server.use(http.get("*/api/issues/project/:id", () => HttpResponse.error()));
  renderPage(PATH);
  const button = await screen.findByRole("button", { name: "Try again" });
  expect(screen.getByText("Could not load the issues")).toBeInTheDocument();
  server.resetHandlers();
  await userEvent.click(button);
  expect(await screen.findByText("FakeTitle")).toBeInTheDocument();
});

test("filters by status", async () => {
  renderPage(PATH);
  await screen.findByText("FakeTitle");
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Status" }), "To do");
  expect(await screen.findByText("FakeTitle2")).toBeInTheDocument();
  expect(screen.queryByText("FakeTitle")).not.toBeInTheDocument();
});

test("creates an issue in the form above the table, and opens the page it is on", async () => {
  let sent = {};
  const issues = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, title: `Issue ${i + 1}`, status: "TO_DO", priority: "LOW" }));
  server.use(
    http.get("*/api/issues/project/:id", ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get("page"));
      return pageOf(issues.slice(page * 10, page * 10 + 10), issues.length);
    }),
    http.post("*/api/issues", async ({ request }) => {
      sent = (await request.json()) as object;
      issues.push({ id: 11, title: "New one", status: "DONE", priority: "MEDIUM" });
      return HttpResponse.json(issues[10]);
    }),
  );
  renderPage(`${PATH}?priority=LOW`);
  await screen.findByText("Issue 1");
  const user = userEvent.setup();
  expect(screen.queryByPlaceholderText("Issue title")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "New issue" }));
  const title = screen.getByPlaceholderText("Issue title");
  expect(title).toHaveFocus();
  const form = within(title.closest("form")!);
  await user.type(title, "New one");
  await user.type(form.getByPlaceholderText("Issue description"), "Text");
  await user.selectOptions(form.getByRole("combobox", { name: "Status" }), "DONE");
  await user.selectOptions(form.getByRole("combobox", { name: "Priority" }), "MEDIUM");
  await user.click(form.getByRole("button", { name: "Create issue" }));

  expect(await screen.findByText("New one")).toBeInTheDocument();
  expect(sent).toEqual({ title: "New one", description: "Text", status: "DONE", priority: "MEDIUM", projectId: 1 });
  expect(screen.getByTestId("address")).toHaveTextContent(`${PATH}?page=2`);
  expect(screen.queryByPlaceholderText("Issue title")).not.toBeInTheDocument();
});

test("deletes an issue", async () => {
  let gone = false;
  server.use(
    http.delete("*/api/issues/1", () => {
      gone = true;
      return HttpResponse.json({});
    }),
    http.get("*/api/issues/project/:id", () => pageOf(gone ? [] : [{ id: 1, title: "FakeTitle", status: "TO_DO", priority: "LOW" }])),
  );
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Delete issue 1" }));
  await user.click(screen.getByRole("button", { name: "Delete issue" }));
  expect(await screen.findByText("No issues yet")).toBeInTheDocument();
});

test("goes back a page when the last issue on it is gone", async () => {
  server.use(http.get("*/api/issues/project/:id", () => pageOf([{ id: 1, title: "One", status: "TO_DO", priority: "LOW" }], 10)));
  renderPage(`${PATH}?page=3`);
  await waitFor(() => expect(screen.getByTestId("address").textContent).toBe(PATH));
});

test("people who do not manage the workspace get no delete button", async () => {
  logIn({ userId: 2, sub: "Marko" });
  renderPage(PATH);
  expect(await screen.findAllByRole("option", { name: "Petar" })).not.toHaveLength(0); // the workspace is loaded
  expect(screen.queryByRole("button", { name: /^Delete issue/ })).not.toBeInTheDocument();
});

test("assigns only people in the workspace, and says why it failed", async () => {
  renderPage(PATH);
  const select = await screen.findByRole("combobox", { name: "Assignee of issue 1" });
  await waitFor(() =>
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual(["Unassigned", "Ivan", "Marko", "Petar"]));
  await userEvent.selectOptions(select, "Marko");
  await waitFor(() => expect(within(select).queryByRole("option", { name: "Unassigned" })).not.toBeInTheDocument());

  server.use(http.put("*/api/issues/:id/assign", () => HttpResponse.text("Only members of the workspace can be assigned", { status: 400 })));
  await userEvent.selectOptions(select, "Petar");
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Only members of the workspace can be assigned"));
  expect(within(select).getByRole<HTMLOptionElement>("option", { name: "Marko" }).selected).toBe(true);
});
