import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const sent: object[] = [];
beforeEach(() => {
  vi.clearAllMocks();
  sent.length = 0;
  logIn();
  server.use(
    http.put("*/api/issues/5", async ({ request }) => {
      const body = (await request.json()) as object;
      sent.push(body);
      return HttpResponse.json({ id: 5, ...body });
    }),
  );
});

const open = async () => {
  renderPage("/issues/5");
  await screen.findByRole("heading", { name: "TestIssue" });
  return userEvent.setup();
};
const select = (name: string) => screen.getByRole<HTMLSelectElement>("combobox", { name });

test("shows the issue, its details and the way back to the project", async () => {
  await open();
  expect(screen.getByRole("heading", { name: "#5" })).toBeInTheDocument();
  expect(screen.getByText("TestDescription")).toBeInTheDocument();
  expect(select("Status")).toHaveValue("IN_REVIEW");
  expect(select("Priority")).toHaveValue("LOW");
  expect(within(screen.getByRole("region", { name: "Details" })).getByText("Ivan", { selector: ".jc-person" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "TestProject" })).toHaveAttribute("href", "/workspace/7/projects/1/issues");
});

test("status and priority save when they change, with all four values", async () => {
  const user = await open();
  await user.selectOptions(select("Status"), "Done");
  await user.selectOptions(select("Priority"), "High");
  await waitFor(() => expect(sent).toEqual([
    { title: "TestIssue", description: "TestDescription", status: "DONE", priority: "LOW" },
    { title: "TestIssue", description: "TestDescription", status: "DONE", priority: "HIGH" },
  ]));
});

test("a status that cannot be saved goes back", async () => {
  server.use(http.put("*/api/issues/5", () => HttpResponse.error()));
  const user = await open();
  await user.selectOptions(select("Status"), "Done");
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Could not reach the server. Try again."));
  expect(select("Status")).toHaveValue("IN_REVIEW");
});

test("the assignee saves when it changes", async () => {
  let assigned = {};
  server.use(
    http.put("*/api/issues/5/assign", async ({ request }) => {
      assigned = (await request.json()) as object;
      return HttpResponse.json({});
    }),
  );
  const user = await open();
  await screen.findAllByRole("option", { name: "Petar" });
  await user.selectOptions(select("Assignee"), "Petar");
  await waitFor(() => expect(assigned).toEqual({ assigneeId: 3 }));
  expect(select("Assignee")).toHaveValue("3");
});

test("the title and description can be edited", async () => {
  const user = await open();
  await user.click(screen.getByRole("button", { name: "Edit issue" }));
  await user.clear(screen.getByLabelText("Title"));
  await user.type(screen.getByLabelText("Title"), "UpdatedTitle");
  await user.clear(screen.getByLabelText("Description"));
  await user.type(screen.getByLabelText("Description"), "UpdatedDescription");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(await screen.findByRole("heading", { name: "UpdatedTitle" })).toBeInTheDocument();
  expect(sent).toEqual([{ title: "UpdatedTitle", description: "UpdatedDescription", status: "IN_REVIEW", priority: "LOW" }]);
  expect(toast.success).toHaveBeenCalledWith("Issue saved");
});

test("Cancel keeps the old text", async () => {
  const user = await open();
  await user.click(screen.getByRole("button", { name: "Edit issue" }));
  await user.type(screen.getByLabelText("Title"), " changed");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("heading", { name: "TestIssue" })).toBeInTheDocument();
  expect(sent).toEqual([]);
});

test("what was typed stays when saving fails", async () => {
  server.use(http.put("*/api/issues/5", () => HttpResponse.error()));
  const user = await open();
  await user.click(screen.getByRole("button", { name: "Edit issue" }));
  await user.type(screen.getByLabelText("Title"), " changed");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(screen.getByLabelText("Title")).toHaveValue("TestIssue changed");
});

test("an issue that does not exist, and one that cannot be loaded", async () => {
  server.use(http.get("*/api/issues/5", () => HttpResponse.text("Issue not found", { status: 404 })));
  const { unmount } = renderPage("/issues/5");
  expect(await screen.findByText("This issue does not exist, or you cannot open it")).toBeInTheDocument();
  unmount();

  server.use(http.get("*/api/issues/5", () => HttpResponse.error()));
  renderPage("/issues/5");
  const button = await screen.findByRole("button", { name: "Try again" });
  server.resetHandlers();
  await userEvent.click(button);
  expect(await screen.findByRole("heading", { name: "TestIssue" })).toBeInTheDocument();
});

describe("comments", () => {
  test("show the author and the time", async () => {
    await open();
    const comment = (await screen.findByText("FakeComment2")).closest("article")!;
    expect(within(comment).getByText("Marko")).toBeInTheDocument();
    expect(within(comment).getByText(/^May 3.*10:00$/)).toBeInTheDocument();
  });

  test("can be added, and the text stays if that fails", async () => {
    const user = await open();
    const box = await screen.findByRole("textbox", { name: "Comment" });
    await user.type(box, "Test comment");
    await user.click(screen.getByRole("button", { name: "Post" }));
    expect(await screen.findByText("Test comment", { selector: "p" })).toBeInTheDocument();
    await waitFor(() => expect(box).toHaveValue(""));

    server.use(http.post("*/api/comments", () => HttpResponse.error()));
    await user.type(box, "Lost?");
    await user.click(screen.getByRole("button", { name: "Post" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(box).toHaveValue("Lost?");
  });

  test("can only be deleted by their author", async () => {
    const user = await open();
    await screen.findByText("Introduced testing for issue page");
    expect(screen.queryByRole("button", { name: "Delete comment by Marko" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete comment by Ivan" }));
    await user.click(screen.getByRole("button", { name: "Delete comment" }));
    await waitFor(() => expect(screen.queryByText("Introduced testing for issue page")).not.toBeInTheDocument());
  });

  test("Show more skips and repeats nothing after one was deleted and one was added", async () => {
    let comments = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, content: `Comment ${i + 1}`, createdAt: "2026-05-03T10:00:00", author: "Ivan" }));
    server.use(
      http.get("*/api/comments/5", ({ request }) => {
        const size = Number(new URL(request.url).searchParams.get("size"));
        return HttpResponse.json({ content: comments.slice(0, size), totalElements: comments.length });
      }),
      http.delete("*/api/comments/2", () => {
        comments = comments.filter((c) => c.id !== 2);
        return HttpResponse.json({});
      }),
      http.post("*/api/comments", () => {
        comments = [...comments, { ...comments[0], id: 13, content: "Comment 13" }];
        return HttpResponse.json(comments[comments.length - 1]);
      }),
    );
    const user = await open();
    await screen.findByText("Comment 5");
    await user.click(screen.getAllByRole("button", { name: "Delete comment by Ivan" })[1]);
    await user.click(screen.getByRole("button", { name: "Delete comment" }));
    await waitFor(() => expect(screen.queryByText("Comment 2")).not.toBeInTheDocument());
    await user.type(screen.getByRole("textbox", { name: "Comment" }), "Comment 13");
    await user.click(screen.getByRole("button", { name: "Post" }));
    await screen.findByText("Comment 13", { selector: "p" });

    await user.click(screen.getByRole("button", { name: "Show more" }));
    await screen.findByText("Comment 8");
    while (screen.queryByRole("button", { name: "Show more" })) {
      await user.click(screen.getByRole("button", { name: "Show more" }));
      await waitFor(() => expect(screen.queryByRole("button", { name: "Show more" })?.hasAttribute("disabled") ?? false).toBe(false));
    }
    expect(screen.getAllByText(/^Comment \d+$/, { selector: "p" }).map((p) => p.textContent))
      .toEqual([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => `Comment ${n}`));
  });
});
