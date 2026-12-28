import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DesignSystemPage from "./DesignSystemPage";

// That no component is missing here is checked by the types of the page
test("every control on the page has a name", () => {
  render(<MemoryRouter><DesignSystemPage /></MemoryRouter>);

  const controls = ["button", "link", "textbox", "searchbox", "combobox"].flatMap((role) => screen.getAllByRole(role));

  expect(controls.length).toBeGreaterThan(50);
  controls.forEach((control) => expect(control).toHaveAccessibleName());
});

test("links stay inside the app", () => {
  render(<MemoryRouter initialEntries={["/design-system"]}><DesignSystemPage /></MemoryRouter>);

  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  screen.getByRole("link", { name: "Projects" }).dispatchEvent(click);

  expect(click.defaultPrevented).toBe(true); // the router took it, so the page does not reload
});
