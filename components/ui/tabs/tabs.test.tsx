import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

describe("Tabs", () => {
  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="pipeline">
        <TabList aria-label="Job sections">
          <Tab value="pipeline" count={31}>Pipeline</Tab>
          <Tab value="brief">Brief</Tab>
        </TabList>
        <TabPanel value="pipeline">Board</TabPanel>
        <TabPanel value="brief">Job record</TabPanel>
      </Tabs>,
    );

    const pipeline = screen.getByRole("tab", { name: /pipeline/i });
    expect(pipeline.getAttribute("aria-selected")).toBe("true");
    expect(pipeline.textContent).toBe("Pipeline31");

    await user.click(pipeline);
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Brief" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Job record");
  });
});
