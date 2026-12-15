import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CardBuilder, { Card, snapTo } from "../src/components/CardBuilder.jsx";

describe("snapTo", () => {
  it("snaps near 0/50/100, returns null otherwise", () => {
    expect(snapTo(49.4)).toBe(50);
    expect(snapTo(1.5)).toBe(0);
    expect(snapTo(99.2)).toBe(100);
    expect(snapTo(30)).toBeNull();
  });
});

describe("Card", () => {
  it("renders default children text", () => {
    const { getByText } = render(<Card>Hi</Card>);
    expect(getByText("Hi")).toBeTruthy();
  });
});

describe("CardBuilder", () => {
  it("shows the card preview with default content", () => {
    const { getByText } = render(<CardBuilder />);
    expect(getByText("Hello World")).toBeTruthy();
  });

  it("reveals jsx and css code on Generate Code", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    // both code boxes appear, each carrying the shared navCard class
    expect(screen.getByText("jsx code file")).toBeTruthy();
    expect(screen.getByText("css code file")).toBeTruthy();
    expect(screen.getByText(/className="navCard"/)).toBeTruthy();
    expect(screen.getByText(/\.navCard \{/)).toBeTruthy();
  });

  it("adds and removes an element from the card", async () => {
    const user = userEvent.setup();
    const { queryByText } = render(<CardBuilder />);
    // pick "Button" in the element type dropdown, then add it with the + button
    await user.selectOptions(screen.getAllByRole("combobox")[1], "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    expect(queryByText("Button #1")).toBeTruthy();
    // generated jsx now carries the button instead of the Hello World fallback
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    expect(screen.getByText(/<button/)).toBeTruthy();
    // remove it and the default preview returns
    await user.click(screen.getByRole("button", { name: "×" }));
    expect(queryByText("Button #1")).toBeNull();
    expect(screen.getByText("Hello World")).toBeTruthy();
  });

  it("resets properties to defaults", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    const width = screen.getByPlaceholderText("e.g. 200px or 50%");
    // jsdom userEvent.type only enters first char; set value natively
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(width),
      "value"
    ).set;
    setter.call(width, "300px");
    width.dispatchEvent(new Event("input", { bubbles: true }));
    expect(width).toHaveValue("300px");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByPlaceholderText("e.g. 200px or 50%")).toHaveValue("");
  });

  it("pin button keeps dropdown selection after adding", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    // element dropdown is now at index 1 (shadow dropdown is index 0)
    const getMainDropdown = () => screen.getAllByRole("combobox")[1];
    await user.click(screen.getByTitle("Pin type"));
    await user.selectOptions(getMainDropdown(), "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    // dropdown stays on "button" because pin is active
    expect(getMainDropdown()).toHaveValue("button");
    // unpin: dropdown resets after next add
    await user.click(screen.getByTitle("Unpin type"));
    await user.selectOptions(getMainDropdown(), "image");
    await user.click(screen.getByRole("button", { name: "+" }));
    expect(getMainDropdown()).toHaveValue("title");
  });

  it("offers an alignment option for text elements and emits text-align", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "title");
    await user.click(screen.getByRole("button", { name: "+" }));
    // the just-added element's block is open; pick center alignment
    const alignSelect = screen
      .getAllByRole("combobox")
      .find((s) => ["left", "center", "right"].includes(s.value));
    await user.selectOptions(alignSelect, "center");
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const pres = container.querySelectorAll("pre");
    const cssText = pres[pres.length - 1].textContent;
    expect(cssText).toContain("text-align: center");
  });

  it("selecting an element block shows its control box in the preview", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    const box = () => document.querySelector(".navCard-button")?.parentElement;
    // add a second element (auto-selects it): the button box loses its outline
    // element dropdown is now at index 1 (shadow dropdown is index 0)
    await user.selectOptions(screen.getAllByRole("combobox")[1], "title");
    await user.click(screen.getByRole("button", { name: "+" }));
    expect(box().style.outline).not.toContain("dashed");
    // select the button from the Properties tab → its dashed box appears
    await user.click(screen.getByText("Button #1"));
    expect(box().style.outline).toContain("dashed");
  });

  it("generates CSS with absolute positioning for elements", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const pres = container.querySelectorAll("pre");
    const cssText = pres[pres.length - 1].textContent;
    expect(cssText).toContain("position: relative");
    expect(cssText).toContain("position: absolute");
    expect(cssText).toContain("left:");
  });

  it("escapes braces/quotes in element text in generated JSX", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "title");
    await user.click(screen.getByRole("button", { name: "+" }));
    const titleInput = screen
      .getAllByDisplayValue("Title")
      .find((el) => el.tagName === "INPUT");
    // jsdom user-event can't key braces; set the value natively instead
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(titleInput),
      "value"
    ).set;
    setter.call(titleInput, 'a{b} <c> & "d"');
    titleInput.dispatchEvent(new Event("input", { bubbles: true }));
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const jsxPre = container.querySelectorAll("pre")[0].textContent;
    // braces become JSX string expressions; < > & become entities
    expect(jsxPre).toContain('{"{"}');
    expect(jsxPre).toContain('{"}"}');
    expect(jsxPre).toContain("&lt;c&gt;");
    expect(jsxPre).toContain("&amp;");
    expect(jsxPre).not.toContain("a{b}");
  });

  it("progress element renders a filled bar in the generated JSX", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "progress");
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const jsxPre = container.querySelectorAll("pre")[0].textContent;
    expect(jsxPre).toContain("width: 60%");
  });

  it("undo removes the last added element", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    expect(screen.getByText("Button #1")).toBeTruthy();
    await user.click(screen.getByTitle("Undo"));
    expect(screen.queryByText("Button #1")).toBeNull();
  });

  it("duplicates an element", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    await user.selectOptions(screen.getAllByRole("combobox")[1], "button");
    await user.click(screen.getByRole("button", { name: "+" }));
    const dupBtns = container.querySelectorAll('[title="Duplicate"]');
    await user.click(dupBtns[0]);
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const jsxText = container.querySelectorAll("pre")[0].textContent;
    expect((jsxText.match(/<button/g) || []).length).toBe(2);
  });

  it("offers extra card themes and emits their CSS surface", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardBuilder />);
    // open the code panel once, then re-read after switching themes
    await user.click(screen.getByRole("button", { name: "Generate Code" }));
    const cssPre = () => {
      const pres = container.querySelectorAll("pre");
      return pres[pres.length - 1];
    };
    await user.click(screen.getByRole("radio", { name: "Brutalism" }));
    // brutal shadow now follows the controllable size (default md → 5px)
    expect(cssPre().textContent).toContain("box-shadow: 5px 5px 0 0 #000000");
    // glass theme adds a backdrop (the CSS pre updates in place on re-render)
    await user.click(screen.getByRole("radio", { name: "Glass" }));
    expect(cssPre().textContent).toContain("backdrop-filter: blur(10px)");
  });
});
