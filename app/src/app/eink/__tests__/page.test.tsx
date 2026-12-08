import { act, render, screen, waitFor } from "@testing-library/react";
import EinkPage from "../page";
import { useConfigStore } from "../../providers/config";
import { reloadPage } from "../../utils/reloadPage";

jest.mock("../../providers/config");
jest.mock("../../utils/reloadPage");
jest.mock("../../components/eink/EinkDepartures", () => ({
  __esModule: true,
  default: () => <div>departures-section</div>,
}));
jest.mock("../../components/eink/EinkLineStatus", () => ({
  __esModule: true,
  default: () => <div>line-status-section</div>,
}));

const mockUseConfigStore = useConfigStore as jest.Mock;

const baseConfig = {
  tfl_best_routes: [],
  rail_departures: [
    {
      origin: "A",
      originCode: "AAA",
      destination: "B",
      destinationCode: "BBB",
      col_2_position: 1,
      col_3_position: 1,
      importance: 2,
    },
  ],
  tube_departures: [],
  tfl_line_status: {
    enabled: true,
    col_2_position: 1,
    col_3_position: 1,
    importance: 1,
  },
  refresh_timer: 10,
};

function setup(
  config: typeof baseConfig,
  {
    lastRefreshTimeStamp = "",
    fetchConfig = jest.fn().mockResolvedValue(undefined),
  }: { lastRefreshTimeStamp?: string; fetchConfig?: jest.Mock } = {},
) {
  mockUseConfigStore.mockImplementation((selector: (s: unknown) => unknown) =>
    selector({ config, fetchConfig, lastRefreshTimeStamp }),
  );
  return fetchConfig;
}

afterEach(() => {
  jest.useRealTimers();
});

describe("EinkPage", () => {
  it("renders sections in importance order with a clamped refresh interval", async () => {
    setup(baseConfig);
    const { container } = render(<EinkPage />);
    await waitFor(() =>
      expect(screen.getByText("departures-section")).toBeInTheDocument(),
    );
    const text = container.textContent ?? "";
    expect(text.indexOf("line-status-section")).toBeLessThan(
      text.indexOf("departures-section"),
    );
    // refresh_timer of 10s is clamped to the 60s minimum
    expect(screen.getByText(/Refreshes every 60s/)).toBeInTheDocument();
    // no timestamp yet, so no "Updated" time in the footer
    expect(screen.queryByText(/Updated/)).not.toBeInTheDocument();
  });

  it("shows the last refresh time in the footer", async () => {
    const timestamp = "2026-12-08T09:05:00.000Z";
    setup(baseConfig, { lastRefreshTimeStamp: timestamp });
    render(<EinkPage />);
    const time = new Date(timestamp).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    expect(
      await screen.findByText(new RegExp(`Updated ${time}\\.`)),
    ).toBeInTheDocument();
  });

  it("reloads the page once refresh_timer seconds have passed", async () => {
    jest.useFakeTimers();
    setup({ ...baseConfig, refresh_timer: 120 });
    render(<EinkPage />);
    await act(async () => {}); // let fetchConfig settle

    act(() => jest.advanceTimersByTime(119_000));
    expect(reloadPage).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(1_000));
    expect(reloadPage).toHaveBeenCalledTimes(1);
  });

  it("doesn't schedule a reload while the config is still loading", async () => {
    jest.useFakeTimers();
    setup(baseConfig, { fetchConfig: jest.fn(() => new Promise(() => {})) });
    render(<EinkPage />);
    await act(async () => {});

    act(() => jest.advanceTimersByTime(10 * 60_000));
    expect(reloadPage).not.toHaveBeenCalled();
    expect(screen.getByText("Loading configuration...")).toBeInTheDocument();
  });

  it("shows an empty message when nothing is configured", async () => {
    setup({
      ...baseConfig,
      rail_departures: [],
      tfl_line_status: { ...baseConfig.tfl_line_status, enabled: false },
    });
    render(<EinkPage />);
    await waitFor(() =>
      expect(screen.getByText(/Nothing configured yet/)).toBeInTheDocument(),
    );
  });
});
