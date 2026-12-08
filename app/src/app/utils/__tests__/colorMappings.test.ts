import {
  getDepartureStatusBarColor,
  getSeverityBorderColor,
  getSeverityStatusBarColor,
  getSeverityTextColor,
} from "../colorMappings";

describe("severity colour getters", () => {
  it.each([
    [1, "red-900"],
    [2, "red-800"],
    [3, "red-700"],
    [4, "red-500"],
    [5, "red-400"],
    [6, "orange-400"],
    [7, "orange-500"],
    [8, "yellow-400"],
    [9, "yellow-300"],
    [10, "green-400"],
  ])("severity %i maps to %s", (severity, colour) => {
    expect(getSeverityStatusBarColor(severity)).toBe(`bg-${colour}`);
    expect(getSeverityTextColor(severity)).toBe(`text-${colour} font-semibold`);
    expect(getSeverityBorderColor(severity)).toBe(`border-${colour}`);
  });

  it.each([0, 11])("unknown severity %i falls back to gray", (severity) => {
    expect(getSeverityStatusBarColor(severity)).toBe("bg-gray-500");
    expect(getSeverityTextColor(severity)).toBe("text-gray-300");
    expect(getSeverityBorderColor(severity)).toBe("border-gray-500");
  });
});

describe("getDepartureStatusBarColor", () => {
  it.each([
    ["On time", "bg-green-500"],
    ["Early", "bg-blue-500"],
    ["Late", "bg-yellow-500"],
    ["Cancelled", "bg-red-500"],
  ] as const)("%s maps to %s", (status, colour) => {
    expect(getDepartureStatusBarColor(status)).toBe(colour);
  });
});
