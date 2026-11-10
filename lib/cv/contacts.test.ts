import { describe, expect, it } from "vitest";
import { extractContacts, nameFromFileName } from "./contacts";

describe("extractContacts", () => {
  it("reads a typical Kenyan CV header", () => {
    const text = [
      "CURRICULUM VITAE",
      "WANJIRU KAMAU",
      "P.O. Box 12345-00100, Nairobi",
      "Tel: 0712 345 678 | Email: Wanjiru.Kamau@Example.com",
      "linkedin.com/in/wanjiru-kamau/",
      "PROFESSIONAL SUMMARY",
    ].join("\n");
    expect(extractContacts(text, "cv.pdf")).toEqual({
      fullName: "Wanjiru Kamau",
      email: "wanjiru.kamau@example.com",
      phone: "+254712345678",
      linkedinUrl: "https://www.linkedin.com/in/wanjiru-kamau",
    });
  });

  it("handles +254 numbers with brackets and dashes", () => {
    expect(extractContacts("Otieno Ochieng\nMobile: (+254) 700-000-012", "x.pdf").phone).toBe("+254700000012");
  });

  it("skips numbers that aren't phones, like years and ID numbers", () => {
    expect(extractContacts("Grace Muthoni\n2016 - 2021\nID 12345678", "x.pdf").phone).toBeNull();
  });

  it("falls back to the file name when the text has no name line", () => {
    expect(extractContacts("Experienced accountant with ten years in audit.", "Brian_Kiprotich_CV.pdf").fullName).toBe("Brian Kiprotich");
  });

  it("returns nulls rather than guesses when nothing is found", () => {
    expect(extractContacts("", "document.pdf")).toEqual({ fullName: null, email: null, phone: null, linkedinUrl: null });
  });
});

describe("nameFromFileName", () => {
  it.each([
    ["Wanjiru_Kamau-CV (2).pdf", "Wanjiru Kamau"],
    ["fatuma hassan resume updated.docx", "Fatuma Hassan"],
    ["CV_OTIENO_OCHIENG.pdf", "Otieno Ochieng"],
    ["scan0001.pdf", null],
  ])("%s → %s", (file, name) => {
    expect(nameFromFileName(file)).toBe(name);
  });
});
