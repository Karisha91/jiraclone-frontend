import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import { logIn } from "../test/token";
import { renderPage } from "../test/renderPage";

beforeEach(() => {
  logIn();
});

// The page, its button, the question, and the button that confirms
test.each([
  ["project", "/workspace/1/projects", "Delete FakeProject1", "Delete FakeProject1?", "Delete project"],
  ["workspace", "/workspace/1/settings", "Delete this workspace", "Delete FakeWorkspace1?", "Delete workspace"],
  ["issue", "/workspace/1/projects/1/issues", "Delete issue 1", "Delete FakeTitle?", "Delete issue"],
  ["comment", "/issues/1", "Delete comment by Ivan", "Delete the comment by Ivan?", "Delete comment"],
  ["member", "/workspace/1/members", "Remove Marko", "Remove Marko?", "Remove member"],
])("a %s is only deleted after the question", async (_, address, button, question, confirm) => {
  const deleted = vi.fn();
  server.use(
    http.delete("*/api/*", () => {
      deleted();
      return HttpResponse.json({});
    }),
  );
  renderPage(address);
  const user = userEvent.setup();

  await user.click((await screen.findAllByRole("button", { name: button }))[0]);
  expect(screen.getByRole("dialog", { name: question })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(deleted).not.toHaveBeenCalled();

  await user.click(screen.getAllByRole("button", { name: button })[0]);
  await user.click(screen.getByRole("button", { name: confirm }));
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(deleted).toHaveBeenCalledTimes(1);
});
