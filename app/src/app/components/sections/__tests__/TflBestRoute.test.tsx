import { render, screen } from "@testing-library/react";
import TflBestRoute from "../TflBestRoute";
import { useFetch } from "../../../hooks/useFetch";

jest.mock("../../../hooks/useFetch");
jest.mock("../../common/RouteEndpoints", () => ({
  __esModule: true,
  default: ({
    from,
    to,
  }: {
    from: { placeName: string };
    to: { placeName: string };
  }) => (
    <div>
      endpoints:{from.placeName}&gt;{to.placeName}
    </div>
  ),
}));
jest.mock("../../common/JourneyMetrics", () => ({
  __esModule: true,
  default: ({ duration, fare }: { duration: number; fare?: number }) => (
    <div>
      metrics:{duration}:{fare}
    </div>
  ),
}));
jest.mock("../../common/RouteSteps", () => ({
  __esModule: true,
  default: ({ legs }: { legs: unknown[] }) => <div>steps:{legs.length}</div>,
}));

const mockUseFetch = useFetch as jest.Mock;

const from = { placeName: "Alpha", naptanOrAtco: "AAA" };
const to = { placeName: "Beta", naptanOrAtco: "BBB" };

describe("TflBestRoute", () => {
  it("shows the loading message while loading", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<TflBestRoute from={from} to={to} />);
    expect(
      screen.getByText("Finding your perfect route..."),
    ).toBeInTheDocument();
  });

  it("shows the error message on error", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: "boom" });
    render(<TflBestRoute from={from} to={to} />);
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it("shows 'No route data available' when there is no data", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: null });
    render(<TflBestRoute from={from} to={to} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "No route data available",
    );
  });

  it("renders the endpoints, metrics and steps", () => {
    mockUseFetch.mockReturnValue({
      data: {
        duration: 42,
        arrival: "2026-01-01T10:00:00Z",
        fare: 2.5,
        legs: [{}, {}, {}],
      },
      loading: false,
      error: null,
    });
    render(<TflBestRoute from={from} to={to} />);

    expect(screen.getByText("Optimal Route")).toBeInTheDocument();
    expect(screen.getByText("endpoints:Alpha>Beta")).toBeInTheDocument();
    expect(screen.getByText("metrics:42:2.5")).toBeInTheDocument();
    expect(screen.getByText("steps:3")).toBeInTheDocument();
  });

  it("builds the fetch URL from the two NaPTAN codes", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<TflBestRoute from={from} to={to} />);
    expect(mockUseFetch).toHaveBeenCalledWith("/api/best-route/AAA/BBB");
  });
});
