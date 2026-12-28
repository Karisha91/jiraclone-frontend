import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { renderPage } from "../test/renderPage";
import { server } from "../test/server";
import { logIn } from "../test/token";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const SETTINGS = "/workspace/1/settings";
const account = (change: object = {}) => ({ id: 1, username: "Ivan", email: "ivan@example.com", avatarUrl: null, subscriptionStatus: "FREE", ...change });

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
});

describe("settings", () => {
  const withPlan = (subscriptionStatus: string) =>
    server.use(http.get("*/api/users/me", () => HttpResponse.json(account({ subscriptionStatus }))));

  test("hides the upgrade for people with premium", async () => {
    withPlan("PREMIUM");
    renderPage(SETTINGS);
    expect(await screen.findByText(/You have Premium/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /upgrade/i })).not.toBeInTheDocument();
  });

  test.each(["FREE", "EXPIRED"])("offers the upgrade on the plan %s", async (plan) => {
    withPlan(plan);
    renderPage(SETTINGS);
    expect(await screen.findByRole("button", { name: /upgrade/i })).toBeInTheDocument();
  });

  test("shows why a checkout failed and stays on the page", async () => {
    const message = "Could not start the payment. Try again later.";
    server.use(http.post("*/api/checkout", () => HttpResponse.text(message, { status: 502 })));
    const address = window.location.href;
    renderPage(SETTINGS);
    await userEvent.click(await screen.findByRole("button", { name: /upgrade/i }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(window.location.href).toBe(address);
    expect(screen.getByRole("button", { name: /upgrade/i })).toBeEnabled();
  });

  test("saves the name and the description, and the sidebar shows the new name", async () => {
    let sent = {};
    server.use(
      http.put("*/api/workspace/1", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.json({ id: 1, ...sent, owner: { id: 1, username: "Ivan" }, members: [], projects: [] });
      }),
    );
    renderPage(SETTINGS);
    const user = userEvent.setup();
    const name = await screen.findByLabelText("Name");
    expect(name).toHaveValue("FakeWorkspace1");
    await user.clear(name);
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(name).toHaveAccessibleDescription("Enter a name");
    expect(sent).toEqual({});
    await user.type(name, "Bakery{Enter}");
    expect(await screen.findByRole("link", { name: "Bakery" })).toBeInTheDocument();
    expect(sent).toEqual({ name: "Bakery", description: "FakeDesc" });
  });

  test("a member sees the workspace, but cannot change or delete it", async () => {
    logIn({ userId: 2, sub: "Marko" });
    renderPage(SETTINGS);
    expect(await screen.findByText("Only the owner, Ivan, can change this.")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
  });

  const deleteIt = async () => {
    renderPage(SETTINGS);
    await userEvent.click(await screen.findByRole("button", { name: "Delete this workspace" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete workspace" }));
  };

  test("deleting a workspace opens the list of workspaces", async () => {
    server.use(http.delete("*/api/workspace/1", () => HttpResponse.json({})));
    await deleteIt();
    await waitFor(() => expect(screen.getByTestId("address")).toHaveTextContent(/^\/workspace$/));
    expect(localStorage.getItem("workspaceId")).toBeNull();
  });

  test("deleting a workspace without permission shows the reason", async () => {
    const reason = "Only the owner of the workspace can do this";
    server.use(http.delete("*/api/workspace/:id", () => HttpResponse.text(reason, { status: 403 })));
    await deleteIt();
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(reason));
    expect(screen.getByTestId("address")).toHaveTextContent(SETTINGS);
  });
});

describe("the own profile", () => {
  const passwordForm = async () => within(await screen.findByRole("form", { name: "Change password" }));
  const fillIn = async (repeated = "new") => {
    renderPage("/profile/1");
    const user = userEvent.setup();
    const form = await passwordForm();
    await user.type(form.getByLabelText("Old password"), "old");
    await user.type(form.getByLabelText("New password"), "new");
    await user.type(form.getByLabelText("Repeat new password"), repeated);
    await user.click(form.getByRole("button", { name: "Change password" }));
  };

  test("sends the old and the new password together and keeps the new login", async () => {
    let sent = {};
    const token = `${logIn()}2`;
    server.use(
      http.put("*/api/users/me/change-password", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.text(token);
      }),
    );
    await fillIn();
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Password changed"));
    expect(sent).toEqual({ oldPassword: "old", newPassword: "new" });
    expect(localStorage.getItem("token")).toBe(token);
    expect(screen.getByLabelText("Old password")).toHaveValue("");
  });

  test("shows that the old password is wrong", async () => {
    const token = localStorage.getItem("token");
    server.use(http.put("*/api/users/me/change-password", () => HttpResponse.text("Old password is incorrect", { status: 400 })));
    await fillIn();
    await waitFor(() => expect(screen.getByLabelText("Old password")).toHaveAccessibleDescription("This is not your old password"));
    expect(localStorage.getItem("token")).toBe(token);
  });

  test("shows that the new passwords are not the same", async () => {
    await fillIn("other");
    expect(screen.getByLabelText("Repeat new password")).toHaveAccessibleDescription("The passwords are not the same");
  });

  test("changes the username, or says that it is taken", async () => {
    const taken = "The username Marko is already taken";
    let sent = "";
    server.use(
      http.put("*/api/users/me/username", () => HttpResponse.text(taken, { status: 409 }), { once: true }),
      http.put("*/api/users/me/username", async ({ request }) => {
        sent = await request.text();
        return HttpResponse.text(logIn({ sub: "Ivana" }));
      }),
    );
    renderPage("/profile/1");
    const user = userEvent.setup();
    const field = await screen.findByLabelText("Username", { selector: "input" });
    await user.clear(field);
    await user.type(field, "Marko{Enter}");
    await waitFor(() => expect(field).toHaveAccessibleDescription(taken));
    await user.clear(field);
    await user.type(field, "Ivana{Enter}");
    expect(await screen.findByRole("heading", { name: "Ivana" })).toBeInTheDocument();
    expect(sent).toBe("Ivana");
  });

  test("uploads a picture, but not one that the server would refuse", async () => {
    const url = "https://example.com/new.png";
    server.use(http.post("*/api/users/me/upload", () => HttpResponse.text(url)));
    renderPage("/profile/1");
    const user = userEvent.setup();
    const input = await screen.findByLabelText("Picture");
    await user.upload(input, new File([new Uint8Array(1024 * 1024 + 1)], "big.png", { type: "image/png" }));
    expect(toast.error).toHaveBeenCalledWith("Choose a picture smaller than 1 MB");
    await user.upload(input, new File(["x"], "small.png", { type: "image/png" }));
    expect(await screen.findByRole("img", { name: "Ivan" })).toHaveAttribute("src", url);

    const failed = "Could not upload the picture. Your old one is still there.";
    server.use(http.post("*/api/users/me/upload", () => HttpResponse.text(failed, { status: 502 })));
    await user.upload(input, new File(["x"], "small.png", { type: "image/png" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(failed));
    expect(screen.getByRole("img", { name: "Ivan" })).toHaveAttribute("src", url);
  });
});

describe("the profile of the demo account", () => {
  test("has nothing to change", async () => {
    server.use(http.get("*/api/users/me", () => HttpResponse.json(account({ username: "demo", demo: true }))));
    renderPage("/profile/1");
    expect(await screen.findByRole("heading", { name: "demo" })).toBeInTheDocument();
    expect(screen.getByText(/shares this account/)).toBeInTheDocument();
    const main = within(screen.getByRole("main"));
    expect(main.queryByRole("button")).not.toBeInTheDocument();
    expect(main.queryByRole("form")).not.toBeInTheDocument();
  });
});

describe("the profile of someone else", () => {
  test("can only be read", async () => {
    server.use(http.get("*/api/users/2", () => HttpResponse.json({ id: 2, username: "Marko", avatarUrl: null })));
    renderPage("/profile/2");
    expect(await screen.findByRole("heading", { name: "Marko" })).toBeInTheDocument();
    const main = within(screen.getByRole("main"));
    expect(main.queryByRole("button")).not.toBeInTheDocument();
    expect(main.queryByRole("form")).not.toBeInTheDocument();
  });

  test("says when nobody has this number", async () => {
    server.use(http.get("*/api/users/99", () => HttpResponse.text("User not found with id: 99", { status: 404 })));
    renderPage("/profile/99");
    expect(await screen.findByText("This person does not exist")).toBeInTheDocument();
  });
});

describe("after the payment", () => {
  test.each([
    ["/success", /Thank you for upgrading/],
    ["/cancel", /nothing was charged/],
  ])("%s links back to the settings of the last workspace", async (path, text) => {
    localStorage.setItem("workspaceId", "7");
    renderPage(path);
    expect(screen.getByText(text)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Back to Settings" }));
    expect(screen.getByTestId("address")).toHaveTextContent("/workspace/7/settings");
  });

  test("links to the workspaces when there is no last one", () => {
    renderPage("/success");
    expect(screen.getByRole("link", { name: "Back to workspaces" })).toHaveAttribute("href", "/workspace");
  });
});
