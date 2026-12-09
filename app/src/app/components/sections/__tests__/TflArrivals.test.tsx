import { render, screen } from "@testing-library/react";
import TflArrivals from "../TflArrivals";
import { useFetch } from "../../../hooks/useFetch";

jest.mock("../../../hooks/useFetch");
jest.mock("../../common/TflArrivalCard", () => ({
  __esModule: true,
  default: ({ arrival }: { arrival: { id: string } }) => (
    <div data-testid="arrival-card">{arrival.id}</div>
  ),
}));

const mockUseFetch = useFetch as jest.Mock;
const ready = (data: unknown) => ({ data, loading: false, error: null });

const arrival = (id: string) => ({ id });
const props = { stationId: "940GZZLUKSX", stationName: "King's Cross" };

describe("TflArrivals", () => {
  it("shows the loading message while loading", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<TflArrivals {...props} />);
    expect(screen.getByText("Loading tube arrivals...")).toBeInTheDocument();
  });

  it("shows the error message on error", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: "boom" });
    render(<TflArrivals {...props} />);
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it.each([[null], [{}]])(
    "shows 'No arrivals data available' for %p",
    (data) => {
      mockUseFetch.mockReturnValue(ready(data));
      render(<TflArrivals {...props} />);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "No arrivals data available",
      );
    },
  );

  it("shows at most 3 arrivals per platform", () => {
    mockUseFetch.mockReturnValue(
      ready({
        lines: {
          victoria: {
            lineName: "Victoria",
            arrivals: {
              "Platform 1": ["a", "b", "c", "d", "e"].map(arrival),
              "Platform 2": ["f", "g"].map(arrival),
            },
          },
        },
      }),
    );
    render(<TflArrivals {...props} />);

    expect(screen.getByText("King's Cross")).toBeInTheDocument();
    expect(screen.getAllByTestId("arrival-card")).toHaveLength(5);
    expect(screen.queryByText("d")).not.toBeInTheDocument();
    expect(screen.getByText("g")).toBeInTheDocument();
  });

  it("builds the fetch URL from stationId", () => {
    mockUseFetch.mockReturnValue(ready(null));
    render(<TflArrivals {...props} />);
    expect(mockUseFetch).toHaveBeenCalledWith("/api/arrivals/940GZZLUKSX");
  });
});
