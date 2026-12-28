import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import { logIn } from "../test/token";
import IssuesPage from "./IssuesPage";

const issue = { id: 1, title: "One", description: "", status: "TO_DO", priority: "LOW" };
let queries: string[];

beforeEach(() => {
  logIn();
  queries = [];
  server.use(
    http.get("*/api/issues/project/3", ({ request }) => {
      queries.push(new URL(request.url).search);
      return HttpResponse.json({ content: [issue], totalPages: 2, totalElements: 11 });
    }),
  );
  render(
    <MemoryRouter initialEntries={["/workspace/7/projects/3/issues"]}>
      <Routes>
        <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
      </Routes>
    </MemoryRouter>,
  );
});

const lastQuery = (query: string) => waitFor(() => expect(queries[queries.length - 1]).toBe(query));

test("status, priority and my issues are sent to the API, from the first page", async () => {
  const user = userEvent.setup();
  await lastQuery("?page=0&size=10");
  await user.click(await screen.findByRole("button", { name: "Next" }));
  await lastQuery("?page=1&size=10");

  await user.click(screen.getByRole("button", { name: "Done" }));
  await lastQuery("?page=0&size=10&status=DONE");
  await user.click(screen.getByRole("button", { name: "High" }));
  await lastQuery("?page=0&size=10&status=DONE&priority=HIGH");
  await user.click(screen.getByRole("button", { name: "My issues" }));
  await lastQuery("?page=0&size=10&status=DONE&priority=HIGH&mine=true");
});

test("only people in the workspace can be assigned", async () => {
  await userEvent.click(await screen.findByRole("button", { name: "Assign" }));
  const list = (await screen.findByText("Assign Developer")).parentElement!;
  expect(within(list).getAllByRole("option").map((option) => option.textContent)).toEqual(["Ivan", "Marko", "Petar"]);
});

test("choosing the filter that is already on does not leave the page loading", async () => {
  await screen.findByText("One");
  await userEvent.click(screen.getAllByRole("button", { name: "All" })[0]);
  expect(screen.queryByText("Loading issues...")).not.toBeInTheDocument();
});
