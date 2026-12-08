import { formatTimeToStation } from "../formatTimeToStation";

describe("formatTimeToStation", () => {
  it("returns Due for under a minute", () => {
    expect(formatTimeToStation(0)).toBe("Due");
    expect(formatTimeToStation(59)).toBe("Due");
  });

  it("returns whole minutes, rounded down", () => {
    expect(formatTimeToStation(60)).toBe("1 min");
    expect(formatTimeToStation(180)).toBe("3 min");
    expect(formatTimeToStation(239)).toBe("3 min");
  });
});
