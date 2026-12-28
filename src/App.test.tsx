import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import App from "./App";
import { server } from "./test/server";
import { logIn } from "./test/token";
import { clearSession } from "./utils/session";

vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn(), success: vi.fn() },
  Toaster: () => null,
}));

interface FakeClient {
  options: { webSocketFactory: () => unknown; onConnect: () => void };
  subscriptions: Record<string, (message: { body: string }) => void>;
  active: boolean;
}
const sockets = vi.hoisted(() => ({ clients: [] as FakeClient[], urls: [] as string[] }));

vi.mock("sockjs-client", () => ({
  default: class {
    constructor(url: string) {
      sockets.urls.push(url);
    }
  },
}));
vi.mock("@stomp/stompjs", () => ({
  Client: class {
    subscriptions: FakeClient["subscriptions"] = {};
    active = false;
    constructor(public options: FakeClient["options"]) {
      sockets.clients.push(this);
    }
    activate() {
      this.active = true;
      this.options.webSocketFactory();
    }
    deactivate() {
      this.active = false;
    }
    subscribe(destination: string, callback: (message: { body: string }) => void) {
      this.subscriptions[destination] = callback;
    }
  },
}));

const open = (path: string) => {
  window.history.pushState({}, "", path);
  render(<App />);
};

const typeLogin = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Username"), "ivan");
  await user.type(screen.getByLabelText("Password"), "secret{Enter}");
};

beforeEach(() => {
  vi.clearAllMocks();
  sockets.clients.length = 0;
  sockets.urls.length = 0;
});

describe("an ended login", () => {
  test("goes to the login page and says so once", async () => {
    logIn();
    localStorage.setItem("workspaceId", "7");
    server.use(http.all("*/api/*", () => new HttpResponse(null, { status: 401 })));
    open("/workspace/7/dashboard"); // asks for projects, issues and notifications

    expect(await screen.findByRole("heading", { name: "Log in to your workspace" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("workspaceId")).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(vi.mocked(toast.error).mock.calls).toEqual([["Your login ended. Log in again."]]);
  });

  test("is not the same as a wrong password", async () => {
    open("/login");
    await typeLogin();
    expect(await screen.findByText("Wrong username or password")).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe("notifications", () => {
  test("start on login without a reload, and stop on logout", async () => {
    const token = logIn();
    localStorage.clear();
    server.use(http.post("*/api/auth/login", () => HttpResponse.json({ token })));
    open("/login");
    expect(sockets.clients).toHaveLength(0);

    await typeLogin();
    await waitFor(() => expect(sockets.clients).toHaveLength(1));
    expect(sockets.clients[0].active).toBe(true);
    expect(sockets.urls).toEqual([`${import.meta.env.VITE_API_URL}/ws`]);

    act(() => clearSession());
    expect(sockets.clients[0].active).toBe(false);
  });

  test("one about a workspace opens the workspace", async () => {
    logIn();
    open("/workspace");
    await waitFor(() => expect(sockets.clients).toHaveLength(1));
    const [client] = sockets.clients;
    act(() => {
      client.options.onConnect();
      client.subscriptions["/queue/notifications/1"]({
        body: JSON.stringify({ id: 9, message: "Marko added you to: Shop", issueId: null, workspaceId: 7, isRead: false }),
      });
    });
    server.use(http.put("*/api/notifications/9/read", () => HttpResponse.json({})));

    const user = userEvent.setup();
    await user.click(screen.getByText("Notifications"));
    await user.click(screen.getByText("Marko added you to: Shop"));
    expect(await screen.findByRole("heading", { name: "Projects" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/workspace/7/projects");
  });
});
