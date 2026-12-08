import type { ReactElement } from "react";
import { ConfigItemComponents, renderConfigItem } from "../renderConfigItem";
import type { ConfigItem } from "../groupAndSortItems";

const pos = { col_2_position: 1, col_3_position: 1, importance: 1 };

const components: ConfigItemComponents = {
  rail_departure: () => null,
  tfl_best_route: () => null,
  tube_departure: () => null,
  tfl_line_status: () => null,
};

const render = (item: ConfigItem) =>
  renderConfigItem(item, "k", components, "arrival") as ReactElement<
    Record<string, unknown>
  >;

describe("renderConfigItem", () => {
  it("maps a rail departure to station props and passes timeDisplay", () => {
    const el = render({
      type: "rail_departure",
      item: {
        origin: "Alpha",
        originCode: "AAA",
        destination: "Beta",
        destinationCode: "BBB",
        ...pos,
      },
      ...pos,
    });
    expect(el.type).toBe(components.rail_departure);
    expect(el.key).toBe("k");
    expect(el.props).toEqual({
      timeDisplay: "arrival",
      fromStation: { stationCode: "AAA", stationName: "Alpha" },
      toStation: { stationCode: "BBB", stationName: "Beta" },
    });
  });

  it("maps a best route to place props", () => {
    const el = render({
      type: "tfl_best_route",
      item: {
        origin: "C",
        originNaPTANOrATCO: "c",
        destination: "D",
        destinationNaPTANOrATCO: "d",
        ...pos,
      },
      ...pos,
    });
    expect(el.type).toBe(components.tfl_best_route);
    expect(el.props).toEqual({
      from: { placeName: "C", naptanOrAtco: "c" },
      to: { placeName: "D", naptanOrAtco: "d" },
    });
  });

  it("maps a tube departure to station id and name", () => {
    const el = render({
      type: "tube_departure",
      item: { stationName: "S", stationId: "s", ...pos },
      ...pos,
    });
    expect(el.type).toBe(components.tube_departure);
    expect(el.props).toEqual({ stationId: "s", stationName: "S" });
  });

  it("renders line status with no props", () => {
    const el = render({
      type: "tfl_line_status",
      item: { enabled: true, ...pos },
      ...pos,
    });
    expect(el.type).toBe(components.tfl_line_status);
    expect(el.props).toEqual({});
  });
});
