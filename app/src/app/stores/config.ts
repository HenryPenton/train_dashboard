import { createStore } from "zustand/vanilla";
import { APP_CONSTANTS } from "../constants/app";

export type BestRoute = {
  origin: string;
  originNaPTANOrATCO: string;
  destination: string;
  destinationNaPTANOrATCO: string;
  col_2_position: number;
  col_3_position: number;
  importance: number;
};

export type DepartureConfig = {
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  col_2_position: number;
  col_3_position: number;
  importance: number;
};

export type TubeDeparture = {
  stationName: string;
  stationId: string;
  col_2_position: number;
  col_3_position: number;
  importance: number;
};

export type TflLineStatusConfig = {
  enabled: boolean;
  col_2_position: number;
  col_3_position: number;
  importance: number;
};

export const THEMES = ["dark", "light", "retro"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "dark";

export const TIME_DISPLAYS = ["departure", "arrival"] as const;
export type TimeDisplay = (typeof TIME_DISPLAYS)[number];
export const DEFAULT_TIME_DISPLAY: TimeDisplay = "departure";

export type ConfigType = {
  tfl_best_routes: BestRoute[];
  rail_departures: DepartureConfig[];
  tube_departures: TubeDeparture[];
  tfl_line_status: TflLineStatusConfig;
  refresh_timer: number;
  theme: Theme;
  time_display: TimeDisplay;
};

export type ConfigState = {
  config: ConfigType;
  lastRefreshTimeStamp: string;
};

export type ConfigActions = {
  fetchConfig: () => Promise<void>;
  forceRefresh: () => void;
  addRoute: (
    route: Omit<BestRoute, "col_2_position" | "col_3_position" | "importance">,
  ) => void;
  addDeparture: (
    departure: Omit<
      DepartureConfig,
      "col_2_position" | "col_3_position" | "importance"
    >,
  ) => void;
  addTubeDeparture: (
    departure: Omit<
      TubeDeparture,
      "col_2_position" | "col_3_position" | "importance"
    >,
  ) => void;
  removeRoute: (index: number) => void;
  removeDeparture: (index: number) => void;
  removeTubeDeparture: (index: number) => void;
  updateRouteColumnPositions: (
    index: number,
    col2: number,
    col3: number,
  ) => void;
  updateDepartureColumnPositions: (
    index: number,
    col2: number,
    col3: number,
  ) => void;
  updateTubeDepartureColumnPositions: (
    index: number,
    col2: number,
    col3: number,
  ) => void;
  updateTflLineStatusColumnPositions: (col2: number, col3: number) => void;
  updateRouteImportance: (index: number, importance: number) => void;
  updateDepartureImportance: (index: number, importance: number) => void;
  updateTubeDepartureImportance: (index: number, importance: number) => void;
  updateTflLineStatusImportance: (importance: number) => void;
  setTflLineStatusEnabled: (enabled: boolean) => void;
  setRefreshTimer: (timer: number) => void;
  setTheme: (theme: Theme) => void;
  setTimeDisplay: (timeDisplay: TimeDisplay) => void;
  saveConfig: () => Promise<void>;
};

export type ConfigStore = ConfigState & ConfigActions;

export const initConfigStore = (): ConfigState => {
  return {
    config: {
      tfl_best_routes: [],
      rail_departures: [],
      tube_departures: [],
      tfl_line_status: {
        enabled: false,
        col_2_position: 1,
        col_3_position: 1,
        importance: 1,
      },
      refresh_timer: APP_CONSTANTS.DEFAULT_REFRESH_TIMER,
      theme: DEFAULT_THEME,
      time_display: DEFAULT_TIME_DISPLAY,
    },
    lastRefreshTimeStamp: "",
  };
};

export const defaultInitState: ConfigState = {
  config: {
    tfl_best_routes: [],
    rail_departures: [],
    tube_departures: [],
    tfl_line_status: {
      enabled: false,
      col_2_position: 1,
      col_3_position: 1,
      importance: 1,
    },
    refresh_timer: APP_CONSTANTS.DEFAULT_REFRESH_TIMER,
    theme: DEFAULT_THEME,
    time_display: DEFAULT_TIME_DISPLAY,
  },
  lastRefreshTimeStamp: "",
};

export const createConfigStore = (
  initState: ConfigState = defaultInitState,
) => {
  return createStore<ConfigStore>()((set, get) => ({
    ...initState,
    fetchConfig: async () => {
      try {
        const res = await fetch(APP_CONSTANTS.API_ENDPOINTS.CONFIG);
        if (!res.ok) throw new Error("Failed to fetch config");
        const config = await res.json();
        set({
          config: {
            ...config,
            theme: THEMES.includes(config.theme) ? config.theme : DEFAULT_THEME,
            time_display: TIME_DISPLAYS.includes(config.time_display)
              ? config.time_display
              : DEFAULT_TIME_DISPLAY,
          },
          lastRefreshTimeStamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error("Failed to fetch config:", error);
      }
    },
    forceRefresh: () => {
      const { fetchConfig } = get();
      fetchConfig();
    },
    addRoute: (route) => {
      const state = get();
      const newRoute = {
        ...route,
        col_2_position: 1,
        col_3_position: 1,
        importance: 1,
      };
      set({
        config: {
          ...state.config,
          tfl_best_routes: [...state.config.tfl_best_routes, newRoute],
        },
      });
    },
    addDeparture: (departure) => {
      const state = get();
      const newDeparture = {
        ...departure,
        col_2_position: 1,
        col_3_position: 1,
        importance: 1,
      };
      set({
        config: {
          ...state.config,
          rail_departures: [...state.config.rail_departures, newDeparture],
        },
      });
    },
    addTubeDeparture: (departure) => {
      const state = get();
      const newDeparture = {
        ...departure,
        col_2_position: 1,
        col_3_position: 1,
        importance: 1,
      };
      set({
        config: {
          ...state.config,
          tube_departures: [...state.config.tube_departures, newDeparture],
        },
      });
    },
    removeRoute: (index) => {
      const state = get();
      const routes = [...state.config.tfl_best_routes];
      routes.splice(index, 1);
      set({
        config: {
          ...state.config,
          tfl_best_routes: routes,
        },
      });
    },
    removeDeparture: (index) => {
      const state = get();
      const departures = [...state.config.rail_departures];
      departures.splice(index, 1);
      set({
        config: {
          ...state.config,
          rail_departures: departures,
        },
      });
    },
    removeTubeDeparture: (index) => {
      const state = get();
      const departures = [...state.config.tube_departures];
      departures.splice(index, 1);
      set({
        config: {
          ...state.config,
          tube_departures: departures,
        },
      });
    },
    updateRouteColumnPositions: (index, col2, col3) => {
      const state = get();
      const routes = [...state.config.tfl_best_routes];
      routes[index] = {
        ...routes[index],
        col_2_position: col2,
        col_3_position: col3,
      };
      set({
        config: {
          ...state.config,
          tfl_best_routes: routes,
        },
      });
    },
    updateDepartureColumnPositions: (index, col2, col3) => {
      const state = get();
      const departures = [...state.config.rail_departures];
      departures[index] = {
        ...departures[index],
        col_2_position: col2,
        col_3_position: col3,
      };
      set({
        config: {
          ...state.config,
          rail_departures: departures,
        },
      });
    },
    updateTubeDepartureColumnPositions: (index, col2, col3) => {
      const state = get();
      const departures = [...state.config.tube_departures];
      departures[index] = {
        ...departures[index],
        col_2_position: col2,
        col_3_position: col3,
      };
      set({
        config: {
          ...state.config,
          tube_departures: departures,
        },
      });
    },
    updateTflLineStatusColumnPositions: (col2, col3) => {
      const state = get();
      set({
        config: {
          ...state.config,
          tfl_line_status: {
            ...state.config.tfl_line_status,
            col_2_position: col2,
            col_3_position: col3,
          },
        },
      });
    },
    updateRouteImportance: (index, importance) => {
      const state = get();
      const routes = [...state.config.tfl_best_routes];
      routes[index] = { ...routes[index], importance };
      set({
        config: {
          ...state.config,
          tfl_best_routes: routes,
        },
      });
    },
    updateDepartureImportance: (index, importance) => {
      const state = get();
      const departures = [...state.config.rail_departures];
      departures[index] = { ...departures[index], importance };
      set({
        config: {
          ...state.config,
          rail_departures: departures,
        },
      });
    },
    updateTubeDepartureImportance: (index, importance) => {
      const state = get();
      const departures = [...state.config.tube_departures];
      departures[index] = { ...departures[index], importance };
      set({
        config: {
          ...state.config,
          tube_departures: departures,
        },
      });
    },
    updateTflLineStatusImportance: (importance) => {
      const state = get();
      set({
        config: {
          ...state.config,
          tfl_line_status: { ...state.config.tfl_line_status, importance },
        },
      });
    },
    setTflLineStatusEnabled: (enabled) => {
      const state = get();
      set({
        config: {
          ...state.config,
          tfl_line_status: { ...state.config.tfl_line_status, enabled },
        },
      });
    },
    setRefreshTimer: (timer) => {
      const state = get();
      set({
        config: {
          ...state.config,
          refresh_timer: timer,
        },
      });
    },
    setTheme: (theme) => {
      const state = get();
      set({ config: { ...state.config, theme } });
    },
    setTimeDisplay: (timeDisplay) => {
      const state = get();
      set({ config: { ...state.config, time_display: timeDisplay } });
    },
    saveConfig: async () => {
      const state = get();
      try {
        const res = await fetch(APP_CONSTANTS.API_ENDPOINTS.CONFIG, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state.config),
        });
        if (!res.ok) throw new Error("Failed to save config");
      } catch (error) {
        console.error("Failed to save config:", error);
      }
    },
  }));
};
