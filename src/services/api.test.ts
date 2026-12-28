import { http, HttpResponse } from "msw";
import toast from "react-hot-toast";
import { server } from "../test/server";
import { logIn } from "../test/token";
import { api, ApiError, errorMessage } from "./api";

vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));
beforeEach(() => vi.clearAllMocks());

const failure = (request: Promise<unknown>) => request.then(() => { throw new Error("It should fail"); }, (error) => error);

test("sends the login token and JSON, and reads JSON", async () => {
  const token = logIn();
  server.use(http.post("*/api/thing", async ({ request }) => HttpResponse.json({
    login: request.headers.get("Authorization"),
    type: request.headers.get("Content-Type"),
    body: await request.json(),
  })));

  expect(await api("/api/thing", { method: "POST", body: { name: "A" } }))
    .toEqual({ login: `Bearer ${token}`, type: "application/json", body: { name: "A" } });
});

test("sends and reads plain text", async () => {
  server.use(http.put("*/api/thing", async ({ request }) =>
    HttpResponse.text(`${request.headers.get("Content-Type")} ${await request.text()}`)));

  expect(await api("/api/thing", { method: "PUT", body: "Marko" })).toBe("text/plain Marko");
});

test("lets the browser set the type of a file upload", async () => {
  server.use(http.post("*/api/thing", ({ request }) => HttpResponse.text(request.headers.get("Content-Type") ?? "")));

  expect(await api("/api/thing", { method: "POST", body: new FormData() })).toMatch(/^multipart\/form-data; boundary=/);
});

test("an answer without content is not an error", async () => {
  server.use(http.delete("*/api/thing", () => new HttpResponse(null, { status: 204 })));

  await expect(api("/api/thing", { method: "DELETE" })).resolves.toBeFalsy();
});

test("a 401 ends the login once, and the requests stay silent", async () => {
  logIn();
  server.use(http.get("*/api/thing", () => new HttpResponse(null, { status: 401 })));
  const settled = vi.fn();
  api("/api/thing").then(settled, settled);
  api("/api/thing").then(settled, settled);

  await vi.waitFor(() => expect(localStorage.getItem("token")).toBeNull());
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(toast.error).toHaveBeenCalledExactlyOnceWith("Your login ended. Log in again.");
  expect(settled).not.toHaveBeenCalled();
});

test("a wrong password at login is an ordinary error, and no token is sent", async () => {
  const token = logIn();
  let sent: string | null = "";
  server.use(http.post("*/api/thing", ({ request }) => {
    sent = request.headers.get("Authorization");
    return new HttpResponse(null, { status: 401 });
  }));

  const error = await failure(api("/api/thing", { method: "POST", withoutLogin: true }));

  expect(error).toBeInstanceOf(ApiError);
  expect(error.status).toBe(401);
  expect(sent).toBeNull();
  expect(localStorage.getItem("token")).toBe(token);
});

describe("the message of an error", () => {
  const messageFor = async (response: () => Response, byStatus?: Record<number, string>) => {
    server.use(http.get("*/api/thing", response));
    return errorMessage(await failure(api("/api/thing")), byStatus);
  };

  test("is the sentence of the server", async () => {
    expect(await messageFor(() => HttpResponse.text("Username already exists", { status: 409 }))).toBe("Username already exists");
  });

  test("is the one of the page, if it has one for this status", async () => {
    expect(await messageFor(() => HttpResponse.text("Bad", { status: 400 }), { 400: "Invalid data" })).toBe("Invalid data");
  });

  test("never shows JSON or HTML", async () => {
    expect(await messageFor(() => HttpResponse.json({ error: "Internal" }, { status: 500 }))).toBe("Something went wrong, please try again");
    expect(await messageFor(() => HttpResponse.html("<h1>502</h1>", { status: 502 }))).toBe("Something went wrong, please try again");
    expect(await messageFor(() => HttpResponse.json({}, { status: 403 }))).toBe("You are not allowed to do this");
  });

  test("says when the server does not answer", async () => {
    expect(await messageFor(() => HttpResponse.error())).toBe("Could not reach the server. Try again.");
  });
});
