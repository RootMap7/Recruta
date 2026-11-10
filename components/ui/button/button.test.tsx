import { render, screen } from "@testing-library/react";
import { Plus } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button, ButtonLink } from "./button";

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button variant="primary">New job</Button>);
    expect(screen.getByRole("button", { name: "New job" }).getAttribute("type")).toBe("button");
  });

  it("hides the icon from screen readers so the label is the name", () => {
    render(
      <Button variant="primary" icon={Plus}>
        New job
      </Button>,
    );
    const button = screen.getByRole("button", { name: "New job" });
    expect(button.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(button.querySelector("svg")?.getAttribute("stroke-width")).toBe("1.75");
  });

  it("renders a link that looks like a button", () => {
    render(
      <ButtonLink href="/jobs/new" variant="primary">
        New job
      </ButtonLink>,
    );
    expect(screen.getByRole("link", { name: "New job" }).getAttribute("href")).toBe("/jobs/new");
  });
});
