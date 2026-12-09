import { render, screen } from "@testing-library/react";
import TflLineStatus from "../TflLineStatus";
import { useFetch } from "../../../hooks/useFetch";

jest.mock("../../../hooks/useFetch");
jest.mock("../../common/LineStatusCard", () => ({
  __esModule: true,
  default: ({ name, severity }: { name: string; severity: number }) => (
    <div data-testid="line-card">
      {name}:{severity}
    </div>
  ),
}));

const mockUseFetch = useFetch as jest.Mock;

describe("TflLineStatus", () => {
  it("shows the loading message while loading", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<TflLineStatus />);
    expect(screen.getByText("Loading line status...")).toBeInTheDocument();
  });

  it("shows the error message on error", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: "boom" });
    render(<TflLineStatus />);
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it.each([[null], [[]]])(
    "shows 'No line status data available' for %p",
    (data) => {
      mockUseFetch.mockReturnValue({ data, loading: false, error: null });
      render(<TflLineStatus />);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "No line status data available",
      );
    },
  );

  it("renders one LineStatusCard per line", () => {
    mockUseFetch.mockReturnValue({
      data: [
        { name: "Victoria", statuses: [], statusSeverity: 10 },
        { name: "Central", statuses: [], statusSeverity: 6 },
      ],
      loading: false,
      error: null,
    });
    render(<TflLineStatus />);

    expect(screen.getByText("TfL Line Status")).toBeInTheDocument();
    const cards = screen.getAllByTestId("line-card");
    expect(cards.map((c) => c.textContent)).toEqual([
      "Victoria:10",
      "Central:6",
    ]);
    expect(mockUseFetch).toHaveBeenCalledWith("/api/line-status");
  });
});
