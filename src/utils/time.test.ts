import { formatTime, timeAgo } from "./time";

beforeEach(() => vi.useFakeTimers({ now: new Date(2026, 11, 28, 12, 0) }));
afterEach(() => vi.useRealTimers());

const at = (...parts: [number, number, number, number, number]) => new Date(...parts).toISOString();

test("formatTime", () => {
  expect(formatTime(at(2026, 11, 28, 0, 5))).toBe("Dec 28, 00:05");
  expect(formatTime(at(2025, 0, 3, 11, 14))).toBe("Jan 3, 2025, 11:14");
});

test.each([
  [at(2026, 11, 28, 12, 1), "Just now"], // the clock of the server can be ahead
  [at(2026, 11, 28, 11, 55), "5 minutes ago"],
  [at(2026, 11, 28, 9, 30), "2 hours ago"],
  [at(2026, 11, 27, 11, 0), "yesterday"],
  [at(2026, 11, 24, 11, 0), "4 days ago"],
  [at(2026, 11, 1, 9, 0), "Dec 1, 09:00"],
])("timeAgo %s", (iso, text) => {
  expect(timeAgo(iso)).toBe(text);
});
