import { fireEvent, render, screen } from "@testing-library/react";
import PlaceDetails from "../PlaceDetails";

const station = { commonName: "King's Cross", naptanID: "940GZZLUKSX" };
const blankRoute = {
  origin: "",
  originNaPTANOrATCO: "",
  destination: "",
  destinationNaPTANOrATCO: "",
};

describe("PlaceDetails", () => {
  it("shows the name and NaPTAN", () => {
    render(<PlaceDetails selectedSidebarItem={station} />);
    expect(screen.getByText("King's Cross")).toBeInTheDocument();
    expect(screen.getByText("940GZZLUKSX")).toBeInTheDocument();
  });

  it("has no buttons when showButtons is false", () => {
    render(
      <PlaceDetails
        selectedSidebarItem={station}
        setPartialRoute={jest.fn()}
        onAddTubeDeparture={jest.fn()}
        isInTubeStations
        showButtons={false}
      />,
    );
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("shows Origin/Destination only when setPartialRoute is given", () => {
    const { rerender } = render(<PlaceDetails selectedSidebarItem={station} />);
    expect(screen.queryByText(/Set as Origin/)).not.toBeInTheDocument();

    const setPartialRoute = jest.fn();
    rerender(
      <PlaceDetails
        selectedSidebarItem={station}
        setPartialRoute={setPartialRoute}
      />,
    );

    fireEvent.click(screen.getByText(/Set as Origin/));
    fireEvent.click(screen.getByText(/Set as Destination/));

    const [originUpdater] = setPartialRoute.mock.calls[0];
    const [destUpdater] = setPartialRoute.mock.calls[1];
    expect(originUpdater(blankRoute)).toEqual({
      ...blankRoute,
      origin: "King's Cross",
      originNaPTANOrATCO: "940GZZLUKSX",
    });
    expect(destUpdater(blankRoute)).toEqual({
      ...blankRoute,
      destination: "King's Cross",
      destinationNaPTANOrATCO: "940GZZLUKSX",
    });
  });

  it("shows the tube button only with a handler and isInTubeStations", () => {
    const onAdd = jest.fn();
    const { rerender } = render(
      <PlaceDetails selectedSidebarItem={station} onAddTubeDeparture={onAdd} />,
    );
    expect(
      screen.queryByText(/Add to Tube Departures/),
    ).not.toBeInTheDocument();

    rerender(<PlaceDetails selectedSidebarItem={station} isInTubeStations />);
    expect(
      screen.queryByText(/Add to Tube Departures/),
    ).not.toBeInTheDocument();

    rerender(
      <PlaceDetails
        selectedSidebarItem={station}
        onAddTubeDeparture={onAdd}
        isInTubeStations
      />,
    );
    fireEvent.click(screen.getByText(/Add to Tube Departures/));
    expect(onAdd).toHaveBeenCalledWith("King's Cross", "940GZZLUKSX");
  });
});
