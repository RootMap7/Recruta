import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field, Input, MoneyInput } from "./field";

describe("Field", () => {
  it("labels the input and links the hint", () => {
    render(
      <Field id="notice" label="Notice period" hint="Asked in every interview">
        {(c) => <Input {...c} />}
      </Field>,
    );
    const input = screen.getByLabelText("Notice period");
    expect(input).toHaveProperty("id", "notice");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe("notice-message");
    expect(document.getElementById("notice-message")?.textContent).toBe("Asked in every interview");
  });

  it("shows the error instead of the hint and marks the input invalid", () => {
    render(
      <Field id="email" label="Client contact email" hint="Used for the pack" error="Enter a full email address">
        {(c) => <Input {...c} />}
      </Field>,
    );
    const input = screen.getByLabelText("Client contact email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByText("Used for the pack")).toBeNull();
    expect(document.getElementById("email-message")?.textContent).toBe("Enter a full email address");
  });

  it("announces the currency of a money input", () => {
    render(
      <Field id="fee" label="Fixed fee" hint="Before VAT">
        {(c) => <MoneyInput {...c} currency="USD" />}
      </Field>,
    );
    const input = screen.getByLabelText("Fixed fee");
    expect(input.getAttribute("aria-describedby")).toBe("fee-currency fee-message");
    expect(document.getElementById("fee-currency")?.textContent).toBe("USD");
  });
});
