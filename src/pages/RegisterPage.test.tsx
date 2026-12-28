import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import App from "../App";
import { server } from "../test/server";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() }, Toaster: () => null }));

const open = () => {
  window.history.pushState({}, "", "/register");
  render(<App />);
  return userEvent.setup();
};
const fillIn = async (email = "ana@example.com") => {
  const user = open();
  await user.type(screen.getByLabelText("Username"), " ana ");
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Create account" }));
};
const answer = (text: string, status: number) =>
  server.use(http.post("*/api/auth/register", () => HttpResponse.text(text, { status })));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("RegisterPage", () => {
  test("should render register page", () => {
    open();
    expect(screen.getByRole("button", { name: "Create account" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  test("should show error message", async () => {
    await fillIn(); // the server refuses it with 400
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Check what you typed and try again"));
  });

  test("checks the address before it sends anything", async () => {
    await fillIn("ana@");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Write the whole address, such as name@example.com");
    expect(toast.error).not.toHaveBeenCalled();
  });

  test.each([
    ["Email", "An account with this email already exists"],
    ["Username", "The username ana is already taken"],
  ])("shows under %s that it is taken", async (field, message) => {
    answer(message, 409);
    await fillIn();
    await vi.waitFor(() => expect(screen.getByLabelText(field)).toHaveAccessibleDescription(message));
    expect(screen.getAllByText(message)).toHaveLength(1);
  });

  test("sends no role, and opens the login", async () => {
    let sent = {};
    server.use(
      http.post("*/api/auth/register", async ({ request }) => {
        sent = (await request.json()) as object;
        return HttpResponse.json({ id: 1 });
      }),
    );
    await fillIn();
    expect(await screen.findByRole("heading", { name: "Log in to your workspace" })).toBeInTheDocument();
    expect(sent).toEqual({ username: "ana", email: "ana@example.com", password: "secret" });
  });
});
