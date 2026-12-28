import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import App from "../App";
import { server } from "../test/server";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() }, Toaster: () => null }));

const open = () => {
  window.history.pushState({}, "", "/login");
  render(<App />);
  return userEvent.setup();
};
const logIn = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Username"), "user");
  await user.type(screen.getByLabelText("Password"), "password{Enter}");
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LoginPage", () => {
  test("should render login form", () => {
    open();
    expect(screen.getByRole("heading", { name: "Log in to your workspace" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password");
  });

  test("shows a wrong password under the password, until something is typed", async () => {
    const user = open();
    await logIn(user);
    await vi.waitFor(() => expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Wrong username or password"));
    expect(toast.error).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Password"), "x");
    expect(screen.queryByText("Wrong username or password")).not.toBeInTheDocument();
  });

  test("asks for what is missing and sends nothing", async () => {
    const sent = vi.fn();
    server.use(http.post("*/api/auth/login", () => { sent(); return HttpResponse.json({}); }));
    const user = open();
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(screen.getByLabelText("Username")).toHaveAccessibleDescription("Enter your username");
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password");
    expect(sent).not.toHaveBeenCalled();
  });

  test("says when the server cannot be reached", async () => {
    server.use(http.post("*/api/auth/login", () => HttpResponse.error()));
    await logIn(open());
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Could not reach the server. Try again."));
    expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  });

  test("should redirect to workspace on successful login", async () => {
    server.use(http.post("*/api/auth/login", () => HttpResponse.json({ token: "fake-jwt-token" })));
    await logIn(open());
    expect(await screen.findByRole("heading", { name: "Workspaces" })).toBeInTheDocument();
  });

  test("one click opens the board of the demo", async () => {
    const token = `header.${btoa(JSON.stringify({ sub: "demo", userId: 9, roles: "DEVELOPER" }))}.signature`;
    server.use(http.post("*/api/auth/demo", () => HttpResponse.json({ token })));
    await open().click(screen.getByRole("button", { name: "Try the demo" }));
    await vi.waitFor(() => expect(window.location.pathname).toBe("/workspace/1/projects/1/board"));
    expect(localStorage.getItem("token")).toBe(token);
  });

  test("shows why the demo does not open", async () => {
    server.use(http.post("*/api/auth/demo", () => HttpResponse.text("Too many login attempts. Please try again later.", { status: 429 })));
    await open().click(screen.getByRole("button", { name: "Try the demo" }));
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Too many login attempts. Please try again later."));
    expect(screen.getByRole("button", { name: "Try the demo" })).toBeEnabled();
  });

  test("says that the server is waking up when an answer takes long", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let answer = () => {};
      server.use(http.post("*/api/auth/demo", async () => {
        await new Promise<void>((resolve) => { answer = resolve; });
        return HttpResponse.error();
      }));
      open();
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      await user.click(screen.getByRole("button", { name: "Try the demo" }));
      expect(screen.getByRole("status")).not.toHaveTextContent("Waking up");
      await vi.advanceTimersByTimeAsync(4000);
      await vi.waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Waking up the server, this can take a minute"));
      answer();
      await vi.waitFor(() => expect(screen.getByRole("status")).not.toHaveTextContent("Waking up"));
    } finally {
      vi.useRealTimers();
    }
  });

  test("should redirect to Register page", async () => {
    await open().click(screen.getByRole("link", { name: "Create an account" }));
    expect(await screen.findByRole("heading", { name: "Create an account" })).toBeInTheDocument();
  });
});
