import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CardBuilder, { Card } from "../src/components/CardBuilder.jsx";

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
    // both code boxes appear, each carrying the shared my-card class
    expect(screen.getByText("jsx code file")).toBeTruthy();
    expect(screen.getByText("css code file")).toBeTruthy();
    expect(screen.getAllByText(/my-card/).length).toBe(2);
  });

  it("resets properties to defaults", async () => {
    const user = userEvent.setup();
    render(<CardBuilder />);
    const width = screen.getByPlaceholderText("e.g. 200px or 50%");
    await user.type(width, "300px");
    expect(width).toHaveValue("300px");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByPlaceholderText("e.g. 200px or 50%")).toHaveValue("");
  });
});
