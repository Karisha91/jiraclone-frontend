import type { Issue, Status } from "../services/IssueService";
import { dropPlace } from "./board";

const card = (id: number, status: Status, position: number) => ({ id, status, position }) as Issue;
const [a, b, c, d] = [card(1, "TO_DO", 1000), card(2, "TO_DO", 2000), card(3, "TO_DO", 3000), card(4, "DONE", 1000)];
const all = [c, a, d, b];

test.each([
  ["down onto a card: below it", a, 2, { status: "TO_DO", position: 2500 }],
  ["down onto the last card: to the end", a, 3, { status: "TO_DO", position: 4000 }],
  ["up onto a card: above it", c, 2, { status: "TO_DO", position: 1500 }],
  ["up onto the first card: to the start", c, 1, { status: "TO_DO", position: 500 }],
  ["onto a card in another column: above it", b, 4, { status: "DONE", position: 500 }],
  ["onto a column: to the end", a, "DONE", { status: "DONE", position: 2000 }],
  ["onto an empty column", a, "IN_REVIEW", { status: "IN_REVIEW", position: 1000 }],
  ["onto its own column: to the end", a, "TO_DO", { status: "TO_DO", position: 4000 }],
  ["onto its own column, already last", c, "TO_DO", null],
  ["onto itself", a, 1, null],
  ["onto a card that is gone", a, 99, null],
])("%s", (_, moved, over, place) => {
  expect(dropPlace(all, moved, over)).toEqual(place);
});
