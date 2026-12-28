import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { server } from "../test/server";
import { logIn } from "../test/token";
import ProfilePage from "./ProfilePage";
import RegisterPage from "./RegisterPage";
import SettingsPage from "./SettingsPage";
import WorkspacePage from "./WorkspacePage";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  logIn();
});

describe("settings", () => {
  const withPlan = (subscriptionStatus: string) =>
    server.use(http.get("*/api/users/me", () => HttpResponse.json({ id: 1, username: "Ivan", subscriptionStatus })));

  test("hides the upgrade for people with premium", async () => {
    let asked = false;
    server.use(
      http.get("*/api/users/me", () => {
        asked = true;
        return HttpResponse.json({ id: 1, username: "Ivan", subscriptionStatus: "PREMIUM" });
      }),
    );
    render(<MemoryRouter><SettingsPage /></MemoryRouter>);
    await waitFor(() => expect(asked).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole("button", { name: /upgrade/i })).not.toBeInTheDocument();
  });

  test.each(["FREE", "EXPIRED"])("offers the upgrade on the plan %s", async (plan) => {
    withPlan(plan);
    render(<MemoryRouter><SettingsPage /></MemoryRouter>);
    expect(await screen.findByRole("button", { name: /upgrade/i })).toBeInTheDocument();
  });

  test("shows why a checkout failed and stays on the page", async () => {
    const message = "Could not start the payment. Try again later.";
    server.use(http.post("*/api/checkout", () => HttpResponse.text(message, { status: 502 })));
    const address = window.location.href;
    render(<MemoryRouter><SettingsPage /></MemoryRouter>);
    await userEvent.click(await screen.findByRole("button", { name: /upgrade/i }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(window.location.href).toBe(address);
  });
});

test("deleting a workspace without permission shows the reason", async () => {
  const reason = "Only the owner of the workspace can do this";
  server.use(http.delete("*/api/workspace/:id", () => HttpResponse.text(reason, { status: 403 })));
  render(<MemoryRouter><WorkspacePage /></MemoryRouter>);
  await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
  await userEvent.click(screen.getByRole("button", { name: "Delete workspace" }));
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(reason));
  expect(screen.getByText("FakeWorkspace1")).toBeInTheDocument();
});

test("registering sends no role and shows that the email is taken", async () => {
  let sent = {};
  server.use(
    http.post("*/api/auth/register", async ({ request }) => {
      sent = (await request.json()) as object;
      return HttpResponse.text("An account with this email already exists", { status: 409 });
    }),
  );
  render(<MemoryRouter><RegisterPage /></MemoryRouter>);
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  const user = userEvent.setup();
  await user.type(screen.getByPlaceholderText("Username"), "ana");
  await user.type(screen.getByPlaceholderText("Email"), "ana@example.com");
  await user.type(screen.getByPlaceholderText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Register" }));
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("An account with this email already exists"));
  expect(sent).toEqual({ username: "ana", email: "ana@example.com", password: "secret" });
});

describe("changing the password", () => {
  const fillIn = async () => {
    render(<MemoryRouter><ProfilePage /></MemoryRouter>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Change Password" }));
    await user.type(screen.getByLabelText("Old password"), "old");
    await user.type(screen.getByLabelText("New password"), "new");
    await user.type(screen.getByLabelText("Repeat new password"), "new");
    await user.click(screen.getByRole("button", { name: "Apply" }));
  };

  test("sends the old and the new password together and keeps the new login", async () => {
    let sent = {};
    server.use(
      http.put("*/api/users/me/change-password", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.text("new.token.here");
      }),
    );
    await fillIn();
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Password updated"));
    expect(sent).toEqual({ oldPassword: "old", newPassword: "new" });
    expect(localStorage.getItem("token")).toBe("new.token.here");
  });

  test("shows that the old password is wrong", async () => {
    const token = localStorage.getItem("token");
    server.use(http.put("*/api/users/me/change-password", () => HttpResponse.text("Old password is incorrect", { status: 400 })));
    await fillIn();
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Old password is incorrect"));
    expect(localStorage.getItem("token")).toBe(token);
  });
});
