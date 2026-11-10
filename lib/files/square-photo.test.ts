import { describe, expect, it } from "vitest";
import { coverCrop } from "./square-photo";

describe("coverCrop", () => {
  it("takes the centre of a landscape photo", () => {
    expect(coverCrop(4000, 3000)).toEqual({ sx: 500, sy: 0, side: 3000 });
  });

  it("takes the centre of a portrait photo", () => {
    expect(coverCrop(1080, 1920)).toEqual({ sx: 0, sy: 420, side: 1080 });
  });

  it("leaves a square photo whole", () => {
    expect(coverCrop(512, 512)).toEqual({ sx: 0, sy: 0, side: 512 });
  });
});
