export const APP_CONSTANTS = {
  MAX_DEPARTURES: 10,
  DEFAULT_REFRESH_TIMER: 300,
  API_ENDPOINTS: {
    CONFIG: "/api/config",
    LINE_STATUS: "/api/line-status",
    ARRIVALS: (stationId: string) => `/api/arrivals/${stationId}`,
    DEPARTURES: (from: string, to: string) =>
      `/api/departures/${from}/to/${to}`,
    BEST_ROUTE: (from: string, to: string) => `/api/best-route/${from}/${to}`,
    SCHEDULES: "/api/schedules",
    TFL_STATION_CODES: "/api/tfl/station-codes",
  },
} as const;
