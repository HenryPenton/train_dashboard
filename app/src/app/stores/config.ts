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

type Placement = {
  col_2_position: number;
  col_3_position: number;
  importance: number;
};

const DEFAULT_PLACEMENT: Placement = {
  col_2_position: 1,
  col_3_position: 1,
  importance: 1,
};

export type ListKey = "tfl_best_routes" | "rail_departures" | "tube_departures";

type ListItem<K extends ListKey> = ConfigType[K][number];

export type ConfigActions = {
  fetchConfig: () => Promise<void>;
  forceRefresh: () => void;
  addItem: <K extends ListKey>(
    key: K,
    item: Omit<ListItem<K>, keyof Placement>,
  ) => void;
  removeItem: (key: ListKey, index: number) => void;
  updateItem: (key: ListKey, index: number, patch: Partial<Placement>) => void;
  updateLineStatus: (patch: Partial<TflLineStatusConfig>) => void;
  setRefreshTimer: (timer: number) => void;
  setTheme: (theme: Theme) => void;
  setTimeDisplay: (timeDisplay: TimeDisplay) => void;
  saveConfig: () => Promise<void>;
};

export type ConfigStore = ConfigState & ConfigActions;

export const initConfigStore = (): ConfigState => ({
  config: {
    tfl_best_routes: [],
    rail_departures: [],
    tube_departures: [],
    tfl_line_status: { enabled: false, ...DEFAULT_PLACEMENT },
    refresh_timer: APP_CONSTANTS.DEFAULT_REFRESH_TIMER,
    theme: DEFAULT_THEME,
    time_display: DEFAULT_TIME_DISPLAY,
  },
  lastRefreshTimeStamp: "",
});

export const createConfigStore = (
  initState: ConfigState = initConfigStore(),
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
    addItem: (key, item) => {
      const { config } = get();
      set({
        config: {
          ...config,
          [key]: [...config[key], { ...item, ...DEFAULT_PLACEMENT }],
        },
      });
    },
    removeItem: (key, index) => {
      const { config } = get();
      set({
        config: {
          ...config,
          [key]: config[key].filter((_, i) => i !== index),
        },
      });
    },
    updateItem: (key, index, patch) => {
      const { config } = get();
      set({
        config: {
          ...config,
          [key]: config[key].map((item, i) =>
            i === index ? { ...item, ...patch } : item,
          ),
        },
      });
    },
    updateLineStatus: (patch) => {
      const { config } = get();
      set({
        config: {
          ...config,
          tfl_line_status: { ...config.tfl_line_status, ...patch },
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
