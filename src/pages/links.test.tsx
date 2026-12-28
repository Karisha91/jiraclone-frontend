import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { renderPage } from "../test/renderPage";
import { logIn } from "../test/token";
import DashboardPage from "./DashboardPage";

const Address = () => <p>Now at {useLocation().pathname}</p>;

beforeEach(() => {
  logIn();
});

test("the project above an issue opens the issues of the project", async () => {
  renderPage("/issues/5");
  await userEvent.click(await screen.findByRole("link", { name: "TestProject" }));
  expect(await screen.findByRole("link", { name: "FakeTitle" })).toBeInTheDocument();
});

test.each(["Total Projects", "Total Issues"])("%s on the dashboard opens the projects", async (name) => {
  render(
    <MemoryRouter initialEntries={["/workspace/7/dashboard"]}>
      <Routes>
        <Route path="/workspace/:workspaceId/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Address />} />
      </Routes>
    </MemoryRouter>,
  );
  await userEvent.click(screen.getByRole("link", { name }));
  expect(screen.getByText("Now at /workspace/7/projects")).toBeInTheDocument();
});

test.each([
  ["Projects", "/workspace/7/projects"],
  ["Board", "/workspace/7/projects/3/board"],
])("%s is one click away from a project", async (name, address) => {
  renderPage("/workspace/7/projects/3/issues");
  await userEvent.click(await screen.findByRole("link", { name }));
  expect(screen.getByTestId("address")).toHaveTextContent(address);
});
