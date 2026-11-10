"use client";

import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs/tabs";

const tabs = [
  { value: "pipeline", label: "Pipeline", count: 31, body: "The board of candidates for this job, by stage." },
  { value: "brief", label: "Brief", body: "The job record extracted from the client's description." },
  { value: "ads", label: "Job ads", body: "The LinkedIn post and the short social post." },
  { value: "pack", label: "Shortlist pack", body: "Approved summaries, in order, ready to send." },
  { value: "placement", label: "Placement", body: "Offer, start date, fee and invoice." },
];

export function TabsDemo() {
  return (
    <Tabs defaultValue="pipeline">
      <TabList aria-label="Job sections">
        {tabs.map((t) => (
          <Tab key={t.value} value={t.value} count={t.count}>
            {t.label}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.value} value={t.value} className="pt-4 text-body text-ink-muted">
          {t.body}
        </TabPanel>
      ))}
    </Tabs>
  );
}
