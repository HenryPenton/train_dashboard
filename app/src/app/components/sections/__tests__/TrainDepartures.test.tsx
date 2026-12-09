import { render, screen } from "@testing-library/react";
import TrainDepartures from "../TrainDepartures";
import { useFetch } from "../../../hooks/useFetch";

jest.mock("../../../hooks/useFetch");
jest.mock("../../common/DepartureCard", () => ({
  __esModule: true,
  default: ({ timeDisplay }: { timeDisplay: string }) => (
    <div data-testid="departure-card" data-time-display={timeDisplay} />
  ),
}));
jest.mock("../../common/NoTrainsCard", () => ({
  __esModule: true,
  default: () => <div>no-trains</div>,
}));

const mockUseFetch = useFetch as jest.Mock;
const ready = (data: unknown) => ({ data, loading: false, error: null });

const stations = {
  fromStation: { stationCode: "AAA", stationName: "Alpha" },
  toStation: { stationCode: "BBB", stationName: "Beta" },
};
const trains = (n: number) =>
  Array.from({ length: n }, () => ({ status: "On time", actual: "10:00" }));

describe("TrainDepartures", () => {
  it("shows the loading message while loading", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<TrainDepartures {...stations} />);
    expect(screen.getByText("Loading departures...")).toBeInTheDocument();
  });

  it("shows the error message on error", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: "boom" });
    render(<TrainDepartures {...stations} />);
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it.each([[null], [[]]])("shows NoTrainsCard for %p", (data) => {
    mockUseFetch.mockReturnValue(ready(data));
    render(<TrainDepartures {...stations} />);
    expect(screen.getByText("no-trains")).toBeInTheDocument();
    expect(screen.queryByTestId("departure-card")).not.toBeInTheDocument();
  });

  it("shows at most 10 cards", () => {
    mockUseFetch.mockReturnValue(ready(trains(12)));
    render(<TrainDepartures {...stations} />);
    expect(screen.getAllByTestId("departure-card")).toHaveLength(10);
  });

  it("links the heading to the realtimetrains search", () => {
    mockUseFetch.mockReturnValue(ready(trains(1)));
    render(<TrainDepartures {...stations} />);
    const link = screen.getByRole("link", { name: /Alpha/ });
    expect(link).toHaveAttribute(
      "href",
      "https://www.realtimetrains.co.uk/search/simple/gb-nr:AAA/to/gb-nr:BBB",
    );
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("fetches the departures URL for the two station codes", () => {
    mockUseFetch.mockReturnValue(ready([]));
    render(<TrainDepartures {...stations} />);
    expect(mockUseFetch).toHaveBeenCalledWith(
      expect.stringContaining("AAA"),
    );
    expect(mockUseFetch.mock.calls.at(-1)?.[0]).toContain("BBB");
  });

  it("passes timeDisplay through, defaulting to departure", () => {
    mockUseFetch.mockReturnValue(ready(trains(1)));
    const { rerender } = render(<TrainDepartures {...stations} />);
    expect(screen.getByTestId("departure-card")).toHaveAttribute(
      "data-time-display",
      "departure",
    );
    rerender(<TrainDepartures {...stations} timeDisplay="arrival" />);
    expect(screen.getByTestId("departure-card")).toHaveAttribute(
      "data-time-display",
      "arrival",
    );
  });
});
