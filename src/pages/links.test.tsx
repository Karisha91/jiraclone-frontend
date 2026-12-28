import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "../test/renderPage";
import { logIn } from "../test/token";

beforeEach(() => {
  logIn();
});

test("the project above an issue opens the issues of the project", async () => {
  renderPage("/issues/5");
  await userEvent.click(await screen.findByRole("link", { name: "TestProject" }));
  expect(await screen.findByRole("link", { name: "FakeTitle" })).toBeInTheDocument();
});

test.each([
  ["View all", "/workspace/7/projects"],
  [/^FakeProject1/, "/workspace/7/projects/1/issues"],
])("%s on the dashboard opens %s", async (name, address) => {
  renderPage("/workspace/7/dashboard");
  await userEvent.click(await screen.findByRole("link", { name }));
  expect(screen.getByTestId("address").textContent).toBe(address);
});

test.each([
  ["Projects", "/workspace/7/projects"],
  ["Board", "/workspace/7/projects/3/board"],
])("%s is one click away from a project", async (name, address) => {
  renderPage("/workspace/7/projects/3/issues");
  await userEvent.click(await screen.findByRole("link", { name }));
  expect(screen.getByTestId("address")).toHaveTextContent(address);
});
