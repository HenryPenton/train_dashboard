export type DepartureStatus = "Early" | "On time" | "Late" | "Cancelled";

export interface Departure {
  status: DepartureStatus;
  platform?: string;
  url?: string;
  origin?: string;
  destination?: string;
  delay?: number;
  actual: string;
  arrival?: string | null;
}

export interface Station {
  stationCode: string;
  stationName: string;
}
