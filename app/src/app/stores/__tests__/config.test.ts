import {
  type BestRoute,
  type ConfigType,
  type DepartureConfig,
  type TubeDeparture,
  createConfigStore,
  initConfigStore,
} from "../config";

type ListKey = "tfl_best_routes" | "rail_departures" | "tube_departures";

const route = (n: number): BestRoute => ({
  origin: `Origin ${n}`,
  originNaPTANOrATCO: `O${n}`,
  destination: `Dest ${n}`,
  destinationNaPTANOrATCO: `D${n}`,
  col_2_position: 1,
  col_3_position: 1,
  importance: n,
});

const departure = (n: number): DepartureConfig => ({
  origin: `Station ${n}`,
  originCode: `S${n}`,
  destination: `Target ${n}`,
  destinationCode: `T${n}`,
  col_2_position: 1,
  col_3_position: 1,
  importance: n,
});

const tube = (n: number): TubeDeparture => ({
  stationName: `Tube ${n}`,
  stationId: `940G${n}`,
  col_2_position: 1,
  col_3_position: 1,
  importance: n,
});

const seededConfig = (): ConfigType => ({
  ...initConfigStore().config,
  tfl_best_routes: [route(1), route(2), route(3)],
  rail_departures: [departure(1), departure(2), departure(3)],
  tube_departures: [tube(1), tube(2), tube(3)],
});

const seeded = () =>
  createConfigStore({ ...initConfigStore(), config: seededConfig() });

const mockFetch = (impl: jest.Mock) => {
  global.fetch = impl as unknown as typeof fetch;
  return impl;
};

let consoleError: jest.SpyInstance;

beforeEach(() => {
  consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

describe("fetchConfig", () => {
  it("logs and leaves state unchanged when the response is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue({ ok: false, status: 500 }));
    const store = seeded();
    const before = store.getState().config;

    await store.getState().fetchConfig();

    expect(consoleError).toHaveBeenCalled();
    expect(store.getState().config).toBe(before);
    expect(store.getState().lastRefreshTimeStamp).toBe("");
  });

  it("logs and leaves state unchanged when fetch rejects", async () => {
    mockFetch(jest.fn().mockRejectedValue(new Error("network down")));
    const store = seeded();
    const before = store.getState().config;

    await expect(store.getState().fetchConfig()).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalled();
    expect(store.getState().config).toBe(before);
    expect(store.getState().lastRefreshTimeStamp).toBe("");
  });

  it("applies the fetched config and sets an ISO refresh timestamp", async () => {
    const fetched = {
      ...seededConfig(),
      refresh_timer: 120,
      theme: "retro",
      time_display: "arrival",
    };
    const fetchMock = mockFetch(
      jest.fn().mockResolvedValue({ ok: true, json: async () => fetched }),
    );
    const store = createConfigStore(initConfigStore());

    await store.getState().fetchConfig();

    expect(fetchMock).toHaveBeenCalledWith("/api/config");
    const state = store.getState();
    expect(state.config).toEqual(fetched);
    expect(state.lastRefreshTimeStamp).not.toBe("");
    expect(new Date(state.lastRefreshTimeStamp).toISOString()).toBe(
      state.lastRefreshTimeStamp,
    );
  });
});

describe("forceRefresh", () => {
  it("calls fetchConfig", () => {
    const store = createConfigStore(initConfigStore());
    const fetchConfig = jest.fn().mockResolvedValue(undefined);
    store.setState({ fetchConfig });

    store.getState().forceRefresh();

    expect(fetchConfig).toHaveBeenCalledTimes(1);
  });
});

describe("add actions", () => {
  const cases = [
    {
      action: "addRoute",
      key: "tfl_best_routes",
      input: {
        origin: "New",
        originNaPTANOrATCO: "NEW",
        destination: "Place",
        destinationNaPTANOrATCO: "PLC",
      },
    },
    {
      action: "addDeparture",
      key: "rail_departures",
      input: {
        origin: "New",
        originCode: "NEW",
        destination: "Place",
        destinationCode: "PLC",
      },
    },
    {
      action: "addTubeDeparture",
      key: "tube_departures",
      input: { stationName: "New", stationId: "940GNEW" },
    },
  ] as const;

  it.each(cases)(
    "$action appends the item with default positions and importance",
    ({ action, key, input }) => {
      const store = seeded();
      const before = store.getState().config;

      (store.getState()[action] as (i: typeof input) => void)(input);

      const after = store.getState().config;
      expect(after[key]).toHaveLength(4);
      expect(after[key][3]).toEqual({
        ...input,
        col_2_position: 1,
        col_3_position: 1,
        importance: 1,
      });
      expect(after[key].slice(0, 3)).toEqual(before[key]);

      const otherKeys = (
        ["tfl_best_routes", "rail_departures", "tube_departures"] as ListKey[]
      ).filter((k) => k !== key);
      for (const other of otherKeys) {
        expect(after[other]).toBe(before[other]);
      }
      expect(after.tfl_line_status).toBe(before.tfl_line_status);
      expect(after.refresh_timer).toBe(before.refresh_timer);
    },
  );
});

describe("remove actions", () => {
  it.each([
    { action: "removeRoute", key: "tfl_best_routes" },
    { action: "removeDeparture", key: "rail_departures" },
    { action: "removeTubeDeparture", key: "tube_departures" },
  ] as const)(
    "$action removes only the item at the index without mutating the old list",
    ({ action, key }) => {
      const store = seeded();
      const beforeList = store.getState().config[key];
      const [first, , third] = beforeList;

      store.getState()[action](1);

      expect(store.getState().config[key]).toEqual([first, third]);
      expect(beforeList).toHaveLength(3);
    },
  );
});

describe("column position updates", () => {
  it.each([
    { action: "updateRouteColumnPositions", key: "tfl_best_routes" },
    { action: "updateDepartureColumnPositions", key: "rail_departures" },
    { action: "updateTubeDepartureColumnPositions", key: "tube_departures" },
  ] as const)("$action updates only the indexed item", ({ action, key }) => {
    const store = seeded();
    const beforeList = store.getState().config[key];

    store.getState()[action](1, 2, 3);

    const afterList = store.getState().config[key];
    expect(afterList[1]).toEqual({
      ...beforeList[1],
      col_2_position: 2,
      col_3_position: 3,
    });
    expect(afterList[0]).toBe(beforeList[0]);
    expect(afterList[2]).toBe(beforeList[2]);
  });
});

describe("importance updates", () => {
  it.each([
    { action: "updateRouteImportance", key: "tfl_best_routes" },
    { action: "updateDepartureImportance", key: "rail_departures" },
    { action: "updateTubeDepartureImportance", key: "tube_departures" },
  ] as const)("$action updates only the indexed item", ({ action, key }) => {
    const store = seeded();
    const beforeList = store.getState().config[key];

    store.getState()[action](1, 7);

    const afterList = store.getState().config[key];
    expect(afterList[1]).toEqual({ ...beforeList[1], importance: 7 });
    expect(afterList[0]).toBe(beforeList[0]);
    expect(afterList[2]).toBe(beforeList[2]);
  });
});

describe("tfl_line_status setters", () => {
  it("updateTflLineStatusColumnPositions sets only the column positions", () => {
    const store = seeded();
    const before = store.getState().config.tfl_line_status;

    store.getState().updateTflLineStatusColumnPositions(2, 3);

    expect(store.getState().config.tfl_line_status).toEqual({
      ...before,
      col_2_position: 2,
      col_3_position: 3,
    });
  });

  it("updateTflLineStatusImportance sets only importance", () => {
    const store = seeded();
    const before = store.getState().config.tfl_line_status;

    store.getState().updateTflLineStatusImportance(4);

    expect(store.getState().config.tfl_line_status).toEqual({
      ...before,
      importance: 4,
    });
  });

  it("setTflLineStatusEnabled sets only enabled", () => {
    const store = seeded();
    const before = store.getState().config.tfl_line_status;

    store.getState().setTflLineStatusEnabled(true);

    expect(store.getState().config.tfl_line_status).toEqual({
      ...before,
      enabled: true,
    });
  });
});

describe("setRefreshTimer", () => {
  it("sets refresh_timer and leaves the rest of the config alone", () => {
    const store = seeded();
    const before = store.getState().config;

    store.getState().setRefreshTimer(300);

    expect(store.getState().config).toEqual({ ...before, refresh_timer: 300 });
  });
});

describe("saveConfig", () => {
  it("POSTs the current config as JSON to /api/config", async () => {
    const fetchMock = mockFetch(jest.fn().mockResolvedValue({ ok: true }));
    const store = seeded();

    await store.getState().saveConfig();

    expect(fetchMock).toHaveBeenCalledWith("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(store.getState().config),
    });
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("logs when the response is not ok", async () => {
    mockFetch(jest.fn().mockResolvedValue({ ok: false, status: 500 }));
    const store = seeded();

    await store.getState().saveConfig();

    expect(consoleError).toHaveBeenCalled();
  });

  it("logs and does not throw when fetch rejects", async () => {
    mockFetch(jest.fn().mockRejectedValue(new Error("network down")));
    const store = seeded();

    await expect(store.getState().saveConfig()).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalled();
  });
});
