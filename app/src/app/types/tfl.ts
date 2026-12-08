export type Arrival = {
  id: string;
  lineId: string;
  lineName: string;
  platformName: string;
  timeToStation: number;
  expectedArrival: string;
  towards: string;
  currentLocation?: string;
  destinationName?: string;
  direction?: string;
};

type LineArrivals = {
  lineName: string;
  arrivals: Record<string, Arrival[]>;
};

export type StationArrivals = {
  lines: Record<string, LineArrivals>;
};

export type LineStatusItem = {
  status: string;
  reason?: string | null;
};

export type LineStatus = {
  name: string;
  statuses: LineStatusItem[];
  statusSeverity: number;
};

export type TflStation = {
  commonName: string;
  naptanID: string;
};
