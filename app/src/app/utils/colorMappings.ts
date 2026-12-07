import { DepartureStatus } from "../components/sections/TrainDepartures";

// Severity-based color mappings (1-10 scale). Class names are written out in
// full so Tailwind can detect them.
const SEVERITY_CLASSES: Record<
  number,
  { bg: string; text: string; border: string }
> = {
  1: {
    bg: "bg-red-900",
    text: "text-red-900 font-semibold",
    border: "border-red-900",
  },
  2: {
    bg: "bg-red-800",
    text: "text-red-800 font-semibold",
    border: "border-red-800",
  },
  3: {
    bg: "bg-red-700",
    text: "text-red-700 font-semibold",
    border: "border-red-700",
  },
  4: {
    bg: "bg-red-500",
    text: "text-red-500 font-semibold",
    border: "border-red-500",
  },
  5: {
    bg: "bg-red-400",
    text: "text-red-400 font-semibold",
    border: "border-red-400",
  },
  6: {
    bg: "bg-orange-400",
    text: "text-orange-400 font-semibold",
    border: "border-orange-400",
  },
  7: {
    bg: "bg-orange-500",
    text: "text-orange-500 font-semibold",
    border: "border-orange-500",
  },
  8: {
    bg: "bg-yellow-400",
    text: "text-yellow-400 font-semibold",
    border: "border-yellow-400",
  },
  9: {
    bg: "bg-yellow-300",
    text: "text-yellow-300 font-semibold",
    border: "border-yellow-300",
  },
  10: {
    bg: "bg-green-400",
    text: "text-green-400 font-semibold",
    border: "border-green-400",
  },
};

export const getSeverityStatusBarColor = (severity: number): string =>
  SEVERITY_CLASSES[severity]?.bg ?? "bg-gray-500";

export const getSeverityTextColor = (severity: number): string =>
  SEVERITY_CLASSES[severity]?.text ?? "text-gray-300";

export const getSeverityBorderColor = (severity: number): string =>
  SEVERITY_CLASSES[severity]?.border ?? "border-gray-500";

// Departure status-based color mappings
export const getDepartureStatusBarColor = (status: DepartureStatus): string => {
  switch (status) {
    case "On time":
      return "bg-green-500";
    case "Early":
      return "bg-blue-500";
    case "Late":
      return "bg-yellow-500";
    default:
      return "bg-red-500";
  }
};
