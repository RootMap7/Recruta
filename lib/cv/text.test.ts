// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeBlankPdf, makeDocx, makePdf } from "@/test/fixtures/make-cv";
import { detectDocument } from "../files/detect";
import { extractContacts } from "./contacts";
import { extractCvText } from "./text";

const LINES = ["OTIENO OCHIENG", "Email: otieno.ochieng@example.com | Tel: 0700 000 012", "Finance Manager, Kijani Agro Supplies (2022 - present)"];

describe("extractCvText", () => {
  it("reads a PDF, and the contacts come out of it", async () => {
    const pdf = await makePdf(LINES);
    expect(detectDocument(pdf)).toBe("pdf");
    const { text, pages } = await extractCvText(pdf, "pdf");
    expect(pages).toBe(1);
    expect(text).toContain("Kijani Agro Supplies");
    expect(extractContacts(text, "cv.pdf")).toMatchObject({ fullName: "Otieno Ochieng", email: "otieno.ochieng@example.com", phone: "+254700000012" });
  });

  it("reads a Word document", async () => {
    const docx = await makeDocx(LINES);
    expect(detectDocument(docx)).toBe("docx");
    const { text } = await extractCvText(docx, "docx");
    expect(text.split("\n")[0]).toBe("OTIENO OCHIENG");
  });

  it("returns no text for a scanned PDF instead of failing", async () => {
    expect((await extractCvText(await makeBlankPdf(), "pdf")).text).toBe("");
  });
});
