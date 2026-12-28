import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

const issue = { id: 1, title: "One", description: "", status: "TO_DO", priority: "LOW" };
let queries: string[];

beforeEach(() => {
  logIn();
  queries = [];
  server.use(
    http.get("*/api/issues/project/3", ({ request }) => {
      const { search, searchParams } = new URL(request.url);
      if (searchParams.get("size") === "10") queries.push(search); // the others only count
      return HttpResponse.json({ content: [issue], totalPages: 2, totalElements: 11 });
    }),
  );
});

const lastQuery = (query: string) => waitFor(() => expect(queries[queries.length - 1]).toBe(query));

test("status, priority and my issues are sent to the API, from the first page", async () => {
  renderPage("/workspace/7/projects/3/issues");
  const user = userEvent.setup();
  await lastQuery("?page=0&size=10");
  await user.click(await screen.findByRole("button", { name: "Next" }));
  await lastQuery("?page=1&size=10");

  await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "Done");
  await lastQuery("?page=0&size=10&status=DONE");
  await user.selectOptions(screen.getByRole("combobox", { name: "Priority" }), "High");
  await lastQuery("?page=0&size=10&status=DONE&priority=HIGH");
  await user.click(screen.getByRole("button", { name: "My issues" }));
  await lastQuery("?page=0&size=10&status=DONE&priority=HIGH&mine=true");
});

test("the filters survive a reload, and the ones both views have go along to the board", async () => {
  renderPage("/workspace/7/projects/3/issues?status=DONE&priority=HIGH&mine=true&page=2");
  await lastQuery("?page=1&size=10&status=DONE&priority=HIGH&mine=true");
  expect(screen.getByRole("button", { name: "My issues" })).toHaveAttribute("aria-pressed", "true");
  const toolbar = within(screen.getByRole("main"));
  expect(toolbar.getByRole("link", { name: "List" })).toHaveAttribute("aria-current", "page");
  expect(toolbar.getByRole("link", { name: "Board" })).toHaveAttribute("href", "/workspace/7/projects/3/board?priority=HIGH&mine=true");
});

test("a filter in the address that does not exist is not used", async () => {
  renderPage("/workspace/7/projects/3/issues?status=NOPE&page=-4");
  await lastQuery("?page=0&size=10");
});
