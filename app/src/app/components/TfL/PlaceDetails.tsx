import React from "react";
import Button from "../common/Button";
import type { BestRoute } from "../../stores/config";
import type { TflStation } from "../../types/tfl";

type Route = Pick<
  BestRoute,
  "origin" | "originNaPTANOrATCO" | "destination" | "destinationNaPTANOrATCO"
>;

interface PlaceDetailsProps {
  selectedSidebarItem: TflStation;
  setPartialRoute?: React.Dispatch<React.SetStateAction<Route>>;
  onAddTubeDeparture?: (stationName: string, stationId: string) => void;
  showButtons?: boolean;
  isInTubeStations?: boolean;
}

const PlaceDetails: React.FC<PlaceDetailsProps> = ({
  selectedSidebarItem,
  setPartialRoute,
  onAddTubeDeparture,
  showButtons = true,
  isInTubeStations = false,
}) => {
  return (
    <div className="bg-surface-0 border border-line rounded-lg p-6 mb-6">
      <h4 className="text-fg-strong font-semibold mb-4 text-lg">
        📍 Place Details
      </h4>
      <div className="space-y-3 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center">
          <span className="font-medium text-fg-soft w-24 mb-1 sm:mb-0">
            Name:
          </span>
          <span className="text-fg-strong font-semibold">
            {selectedSidebarItem.commonName}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center">
          <span className="font-medium text-fg-soft w-24 mb-1 sm:mb-0">
            NaPTAN:
          </span>
          <span className="text-muted font-mono text-sm">
            {selectedSidebarItem.naptanID}
          </span>
        </div>
      </div>
      {showButtons && (
        <div className="flex flex-wrap gap-3">
          {setPartialRoute && (
            <>
              <Button
                variant="primary"
                onClick={() =>
                  setPartialRoute((r: Route) => ({
                    ...r,
                    origin: selectedSidebarItem.commonName,
                    originNaPTANOrATCO: selectedSidebarItem.naptanID,
                  }))
                }
              >
                🚀 Set as Origin
              </Button>
              <Button
                variant="success"
                onClick={() =>
                  setPartialRoute((r: Route) => ({
                    ...r,
                    destination: selectedSidebarItem.commonName,
                    destinationNaPTANOrATCO: selectedSidebarItem.naptanID,
                  }))
                }
              >
                🎯 Set as Destination
              </Button>
            </>
          )}
          {onAddTubeDeparture && isInTubeStations && (
            <Button
              variant="info"
              onClick={() =>
                onAddTubeDeparture(
                  selectedSidebarItem.commonName,
                  selectedSidebarItem.naptanID,
                )
              }
            >
              ➕ Add to Tube Departures
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default PlaceDetails;
