import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

const PATH = "/admin/audit-logs";
const log = { id: 1, username: "Ana", action: "ISSUE_MOVED", occurredAt: new Date(new Date().getFullYear(), 4, 3, 9, 5).toISOString(), entityType: "Issue", entityId: 9, entityName: "Rebuild the table" };
let queries: string[];
const lastQuery = (query: string) => waitFor(() => expect(queries[queries.length - 1]).toBe(query));

beforeEach(() => {
  logIn({ roles: "ADMIN" });
  queries = [];
  server.use(
    http.get("*/api/audit-logs", ({ request }) => {
      queries.push(new URL(request.url).search);
      return HttpResponse.json({ content: [log], totalPages: 3, totalElements: 41 });
    }),
  );
});

test("shows who did what, in words", async () => {
  renderPage(PATH);
  expect(screen.getByRole("heading", { name: "Admin panel" })).toBeInTheDocument();
  expect(screen.getByText("Loading")).toBeInTheDocument();
  const row = (await screen.findByRole("rowheader", { name: /Ana/ })).closest("tr")!;
  expect(within(row).getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["Issue moved", "Rebuild the table", "9", "May 3, 09:05"]);
});

test("the API pages, filters and searches", async () => {
  renderPage(PATH);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Next" }));
  await lastQuery("?page=1&size=20");
  await user.click(screen.getByRole("button", { name: "Issues" }));
  await lastQuery("?page=0&size=20&type=ISSUE");
  expect(screen.getByRole("button", { name: "Issues" })).toHaveAttribute("aria-pressed", "true");

  const before = queries.length;
  await user.type(screen.getByRole("searchbox"), "Ana ");
  await lastQuery("?page=0&size=20&type=ISSUE&search=Ana");
  expect(queries).toHaveLength(before + 1); // not at every key
  expect(screen.getByTestId("address")).toHaveTextContent(`${PATH}?type=ISSUE&search=Ana`);
  await user.click(screen.getByRole("button", { name: "All" }));
  await lastQuery("?page=0&size=20&search=Ana");
  await user.clear(screen.getByRole("searchbox"));
  await lastQuery("?page=0&size=20");
});

test("the filters survive a reload, and a page that does not exist becomes the last one", async () => {
  renderPage(`${PATH}?type=COMMENT&search=a%26b&page=9`);
  await lastQuery("?page=2&size=20&type=COMMENT&search=a%26b");
  expect(queries[0]).toBe("?page=8&size=20&type=COMMENT&search=a%26b");
  expect(screen.getByRole("searchbox")).toHaveValue("a&b");
});

test("says when the log is empty, and when nothing matches", async () => {
  server.use(http.get("*/api/audit-logs", () => HttpResponse.json({ content: [], totalPages: 0, totalElements: 0 })));
  renderPage(PATH);
  expect(await screen.findByText("No log entries yet")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Roles" }));
  expect(await screen.findByText("No matching log entries")).toBeInTheDocument();
});

test("can try again after an error", async () => {
  server.use(http.get("*/api/audit-logs", () => HttpResponse.error(), { once: true }));
  renderPage(PATH);
  expect(await screen.findByText("Could not load the audit logs")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Rebuild the table")).toBeInTheDocument();
});

test("tells everybody else that it is only for admins", async () => {
  server.use(http.get("*/api/audit-logs", () => new HttpResponse(null, { status: 403 })));
  logIn();
  renderPage(PATH);
  expect(await screen.findByText("Only admins can open this page")).toBeInTheDocument();
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});
