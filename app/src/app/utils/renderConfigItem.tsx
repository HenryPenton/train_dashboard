import type { ComponentType } from "react";
import type { TimeDisplay } from "../stores/config";
import type { Station } from "../types/rail";
import type { Place } from "../types/route";
import type { ConfigItem } from "./groupAndSortItems";

/** The component each page renders for each config item type. */
export type ConfigItemComponents = {
  rail_departure: ComponentType<{
    fromStation: Station;
    toStation: Station;
    timeDisplay?: TimeDisplay;
  }>;
  tfl_best_route: ComponentType<{ from: Place; to: Place }>;
  tube_departure: ComponentType<{ stationId: string; stationName: string }>;
  tfl_line_status: ComponentType;
};

export function renderConfigItem(
  configItem: ConfigItem,
  key: string,
  components: ConfigItemComponents,
  timeDisplay?: TimeDisplay,
) {
  switch (configItem.type) {
    case "rail_departure": {
      const { rail_departure: RailDeparture } = components;
      return (
        <RailDeparture
          key={key}
          timeDisplay={timeDisplay}
          fromStation={{
            stationCode: configItem.item.originCode,
            stationName: configItem.item.origin,
          }}
          toStation={{
            stationCode: configItem.item.destinationCode,
            stationName: configItem.item.destination,
          }}
        />
      );
    }
    case "tfl_best_route": {
      const { tfl_best_route: BestRoute } = components;
      return (
        <BestRoute
          key={key}
          from={{
            placeName: configItem.item.origin,
            naptanOrAtco: configItem.item.originNaPTANOrATCO,
          }}
          to={{
            placeName: configItem.item.destination,
            naptanOrAtco: configItem.item.destinationNaPTANOrATCO,
          }}
        />
      );
    }
    case "tube_departure": {
      const { tube_departure: TubeDeparture } = components;
      return (
        <TubeDeparture
          key={key}
          stationId={configItem.item.stationId}
          stationName={configItem.item.stationName}
        />
      );
    }
    case "tfl_line_status": {
      const { tfl_line_status: LineStatus } = components;
      return <LineStatus key={key} />;
    }
    default:
      return null;
  }
}
