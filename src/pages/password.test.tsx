import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import App from "../App";
import { server } from "../test/server";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() }, Toaster: () => null }));

const open = (path: string) => {
  window.history.pushState({}, "", path);
  render(<App />);
  return userEvent.setup();
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("forgot password", () => {
  test("says the same whether the address has an account or not", async () => {
    let sent = {};
    server.use(
      http.post("*/api/auth/forgot-password", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.text("Sent");
      }),
    );
    const user = open("/forgot-password");
    await user.type(screen.getByLabelText("Email"), "ana{Enter}");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Write the whole address, such as name@example.com");
    await user.type(screen.getByLabelText("Email"), "@example.com{Enter}");
    expect(await screen.findByText("If that address has an account, a link is on its way.")).toBeInTheDocument();
    expect(sent).toEqual({ email: "ana@example.com" });
    expect(screen.getByRole("link", { name: "Back to login" })).toHaveAttribute("href", "/login");
  });

  test("shows that it was asked too often", async () => {
    const message = "Too many requests. Please try again later.";
    server.use(http.post("*/api/auth/forgot-password", () => HttpResponse.text(message, { status: 429 })));
    const user = open("/forgot-password");
    await user.type(screen.getByLabelText("Email"), "ana@example.com{Enter}");
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(screen.getByLabelText("Email")).toHaveValue("ana@example.com");
  });
});

describe("reset password", () => {
  const fillIn = async (repeated = "new") => {
    const user = open("/reset-password?token=abc");
    await user.type(screen.getByLabelText("New password"), "new");
    await user.type(screen.getByLabelText("Repeat new password"), `${repeated}{Enter}`);
    return user;
  };

  test("sends the token of the link, once both passwords are the same", async () => {
    let sent = {};
    server.use(
      http.post("*/api/auth/reset-password", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.text("Done");
      }),
    );
    const user = await fillIn("ne");
    expect(screen.getByLabelText("Repeat new password")).toHaveAccessibleDescription("The passwords are not the same");
    expect(sent).toEqual({});
    await user.type(screen.getByLabelText("Repeat new password"), "w{Enter}");
    expect(await screen.findByRole("heading", { name: "Your password is changed" })).toBeInTheDocument();
    expect(sent).toEqual({ token: "abc", newPassword: "new" });
  });

  test.each([400, 404])("offers a new link when the server answers %i", async (status) => {
    server.use(http.post("*/api/auth/reset-password", () => HttpResponse.text("Invalid token", { status })));
    await fillIn();
    expect(await screen.findByRole("link", { name: "Ask for a new link" })).toHaveAttribute("href", "/forgot-password");
  });

  test("offers a new link when the address has no token", () => {
    open("/reset-password");
    expect(screen.getByRole("heading", { name: "This link does not work" })).toBeInTheDocument();
    expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
  });
});
