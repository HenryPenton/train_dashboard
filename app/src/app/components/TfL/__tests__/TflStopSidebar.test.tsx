import { fireEvent, render, screen } from "@testing-library/react";
import TflStopSidebar from "../TflStopSidebar";
import { useFetch } from "../../../hooks/useFetch";

jest.mock("../../../hooks/useFetch");
const mockUseFetch = useFetch as jest.Mock;

const stations = [
  { commonName: "King's Cross", naptanID: "940GZZLUKSX" },
  { commonName: "Victoria", naptanID: "940GZZLUVIC" },
  { commonName: "Bank", naptanID: "940GZZLUBNK" },
];
const tubeOnly = [stations[0], stations[1]];

const mockData = (all: unknown, tube: unknown = null) => {
  mockUseFetch.mockImplementation((url: string) => ({
    data: url.includes("station_type=tube") ? tube : all,
    loading: false,
    error: null,
  }));
};

const setup = (overrides = {}) => {
  const props = {
    searchTerm: "",
    setSearchTerm: jest.fn(),
    selectedSidebarItem: null,
    setSelectedSidebarItem: jest.fn(),
    onTubeStationsChange: jest.fn(),
    ...overrides,
  };
  render(<TflStopSidebar {...props} />);
  return props;
};

describe("TflStopSidebar", () => {
  it.each([
    ["vic", ["Victoria"]],
    ["VICTORIA", ["Victoria"]],
    ["zzluBnk", ["Bank"]],
  ])("filters by name or NaPTAN, ignoring case (%s)", (term, expected) => {
    mockData(stations);
    setup({ searchTerm: term });
    expect(
      screen.getAllByRole("listitem").map((li) => li.firstChild?.textContent),
    ).toEqual(expected);
  });

  it("clicking an item selects the matching station", () => {
    mockData(stations);
    const props = setup();
    fireEvent.click(screen.getByText("Victoria"));
    expect(props.setSelectedSidebarItem).toHaveBeenCalledWith(stations[1]);
  });

  it("calls onTubeStationsChange with a Set of tube NaPTAN IDs", () => {
    mockData(stations, tubeOnly);
    const props = setup();
    expect(props.onTubeStationsChange).toHaveBeenCalledWith(
      new Set(["940GZZLUKSX", "940GZZLUVIC"]),
    );
  });

  it("does not call onTubeStationsChange while tube data is null", () => {
    mockData(stations, null);
    const props = setup();
    expect(props.onTubeStationsChange).not.toHaveBeenCalled();
  });

  it("shows an empty list while the data is null", () => {
    mockData(null);
    setup();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
