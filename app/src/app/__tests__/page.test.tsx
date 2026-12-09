import { act, render, screen, waitFor } from "@testing-library/react";
import Home from "../page";
import { useConfigStore } from "../providers/config";

jest.mock("../providers/config");
jest.mock("../components/sections/TrainDepartures", () => ({
  __esModule: true,
  default: () => <div>dashboard-departures</div>,
}));
jest.mock("../components/sections/TflArrivals", () => ({
  __esModule: true,
  default: () => <div>dashboard-arrivals</div>,
}));
jest.mock("../components/sections/TflBestRoute", () => ({
  __esModule: true,
  default: () => <div>dashboard-route</div>,
}));
jest.mock("../components/sections/TflLineStatus", () => ({
  __esModule: true,
  default: () => <div>dashboard-line-status</div>,
}));

const mockUseConfigStore = useConfigStore as jest.Mock;

const lineStatus = (enabled: boolean) => ({
  enabled,
  col_2_position: 1,
  col_3_position: 1,
  importance: 1,
});

const blankConfig = {
  tfl_best_routes: [],
  rail_departures: [],
  tube_departures: [],
  tfl_line_status: lineStatus(false),
  refresh_timer: 0,
  time_display: "departure",
};

const railConfig = {
  ...blankConfig,
  rail_departures: [
    {
      origin: "A",
      originCode: "AAA",
      destination: "B",
      destinationCode: "BBB",
      col_2_position: 1,
      col_3_position: 1,
      importance: 1,
    },
  ],
};

function setup(
  config: Record<string, unknown>,
  {
    fetchConfig = jest.fn().mockResolvedValue(undefined),
    forceRefresh = jest.fn(),
  }: { fetchConfig?: jest.Mock; forceRefresh?: jest.Mock } = {},
) {
  const state = {
    config,
    fetchConfig,
    forceRefresh,
    lastRefreshTimeStamp: "",
  };
  mockUseConfigStore.mockImplementation((selector: (s: unknown) => unknown) =>
    selector(state),
  );
  return { fetchConfig, forceRefresh, ...render(<Home />) };
}

const setWidth = (width: number) => {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    writable: true,
    value: width,
  });
};

const columnCount = (container: HTMLElement) =>
  container.querySelectorAll(".max-w-md").length;

beforeEach(() => setWidth(500));

afterEach(() => {
  jest.useRealTimers();
});

describe("Home page", () => {
  it("shows 'Loading configuration...' until fetchConfig settles", async () => {
    let resolve!: () => void;
    const fetchConfig = jest.fn(() => new Promise<void>((r) => (resolve = r)));
    setup(railConfig, { fetchConfig });

    expect(screen.getByText("Loading configuration...")).toBeInTheDocument();
    expect(screen.queryByText("dashboard-departures")).not.toBeInTheDocument();

    await act(async () => resolve());

    expect(
      screen.queryByText("Loading configuration..."),
    ).not.toBeInTheDocument();
    expect(screen.getByText("dashboard-departures")).toBeInTheDocument();
  });

  it("shows the welcome card with a Settings link when the config is blank", async () => {
    setup(blankConfig);
    expect(
      await screen.findByText("Welcome to Train Dashboard!"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to Settings" }),
    ).toHaveAttribute("href", "/settings");
  });

  it("is not blank when only line status is enabled", async () => {
    setup({ ...blankConfig, tfl_line_status: lineStatus(true) });
    expect(
      await screen.findByText("dashboard-line-status"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Welcome to Train Dashboard!"),
    ).not.toBeInTheDocument();
  });

  it("renders a configured item with the dashboard section component", async () => {
    setup(railConfig);
    expect(await screen.findByText("dashboard-departures")).toBeInTheDocument();
  });

  it.each([
    [500, 1],
    [1023, 1],
    [1024, 2],
    [1535, 2],
    [1536, 3],
  ])("at innerWidth %i lays out %i column(s)", async (width, columns) => {
    setWidth(width);
    const { container } = setup(railConfig);
    await screen.findByText("dashboard-departures");
    expect(columnCount(container)).toBe(columns);
  });

  it("re-lays out on a resize event", async () => {
    const { container } = setup(railConfig);
    await screen.findByText("dashboard-departures");
    expect(columnCount(container)).toBe(1);

    setWidth(1600);
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    await waitFor(() => expect(columnCount(container)).toBe(3));
  });

  describe("auto refresh", () => {
    it("calls forceRefresh every refresh_timer seconds and clears on unmount", async () => {
      jest.useFakeTimers();
      const forceRefresh = jest.fn();
      const { unmount } = setup(
        { ...railConfig, refresh_timer: 30 },
        { forceRefresh },
      );
      await act(async () => {});

      act(() => jest.advanceTimersByTime(29_999));
      expect(forceRefresh).not.toHaveBeenCalled();
      act(() => jest.advanceTimersByTime(1));
      expect(forceRefresh).toHaveBeenCalledTimes(1);
      act(() => jest.advanceTimersByTime(30_000));
      expect(forceRefresh).toHaveBeenCalledTimes(2);

      unmount();
      act(() => jest.advanceTimersByTime(120_000));
      expect(forceRefresh).toHaveBeenCalledTimes(2);
    });

    it.each([[0], [undefined]])(
      "sets no interval when refresh_timer is %p",
      async (refresh_timer) => {
        jest.useFakeTimers();
        const forceRefresh = jest.fn();
        setup({ ...railConfig, refresh_timer }, { forceRefresh });
        await act(async () => {});

        act(() => jest.advanceTimersByTime(600_000));
        expect(forceRefresh).not.toHaveBeenCalled();
      },
    );
  });
});
