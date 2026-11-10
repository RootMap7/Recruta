import { describe, expect, it } from "vitest";
import { detectDocument, detectImage } from "./detect";

const bytes = (s: string) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));

describe("detectDocument", () => {
  it("recognises a PDF by its header", () => {
    expect(detectDocument(bytes("%PDF-1.7\n..."))).toBe("pdf");
  });

  it("recognises a Word document inside a ZIP", () => {
    expect(detectDocument(bytes("PK\x03\x04....[Content_Types].xml....word/document.xml"))).toBe("docx");
  });

  it("rejects other ZIPs, renamed files and text", () => {
    expect(detectDocument(bytes("PK\x03\x04....xl/workbook.xml"))).toBeNull();
    expect(detectDocument(bytes("MZ\x90\x00 an .exe renamed to .pdf"))).toBeNull();
    expect(detectDocument(bytes("Finance Manager, Nairobi"))).toBeNull();
    expect(detectDocument(new Uint8Array())).toBeNull();
  });
});

describe("detectImage", () => {
  it("recognises JPEG, PNG and WebP by their headers", () => {
    expect(detectImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]))).toBe("jpeg");
    expect(detectImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("png");
    expect(detectImage(bytes("RIFF\x00\x00\x00\x00WEBPVP8 "))).toBe("webp");
  });

  it("rejects SVG, GIF, PDFs and renamed text", () => {
    expect(detectImage(bytes("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).toBeNull();
    expect(detectImage(bytes("GIF89a......"))).toBeNull();
    expect(detectImage(bytes("%PDF-1.7"))).toBeNull();
    expect(detectImage(bytes("RIFF\x00\x00\x00\x00WAVEfmt "))).toBeNull();
    expect(detectImage(new Uint8Array())).toBeNull();
  });
});
