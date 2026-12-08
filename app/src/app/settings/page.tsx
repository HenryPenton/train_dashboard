"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Button from "../components/common/Button";
import Checkbox from "../components/common/Checkbox";
import InputField from "../components/common/InputField";
import SectionCard from "../components/common/SectionCard";
import SectionHeading from "../components/common/SectionHeading";
import PageLayout from "../components/layout/PageLayout";
import PlaceDetails from "../components/TfL/PlaceDetails";
import TflStopSidebar from "../components/TfL/TflStopSidebar";
import type { TflStation } from "../types/tfl";
import ItemList from "../components/settings/ItemList";
import PositionImportanceSelects from "../components/settings/PositionImportanceSelects";
import { APP_CONSTANTS } from "../constants/app";
import { useConfigStore } from "../providers/config";
import {
  THEMES,
  TIME_DISPLAYS,
  type ListKey,
  type Theme,
  type TimeDisplay,
} from "../stores/config";

const THEME_SWATCHES: Record<
  Theme,
  { label: string; bg: string; fg: string; accent: string }
> = {
  dark: { label: "Dark", bg: "#181818", fg: "#f8f8f2", accent: "#67e8f9" },
  light: { label: "Light", bg: "#f3f4f6", fg: "#1f2933", accent: "#0e7490" },
  retro: { label: "Retro", bg: "#000000", fg: "#ffb000", accent: "#ff8c00" },
};

const TIME_DISPLAY_LABELS: Record<TimeDisplay, string> = {
  departure: "Departure",
  arrival: "Arrival",
};

const EMPTY_ROUTE = {
  origin: "",
  originNaPTANOrATCO: "",
  destination: "",
  destinationNaPTANOrATCO: "",
};

const EMPTY_DEPARTURE = {
  origin: "",
  originCode: "",
  destination: "",
  destinationCode: "",
};

const EMPTY_TUBE_DEPARTURE = {
  stationName: "",
  stationId: "",
};

export default function Settings() {
  const {
    config,
    fetchConfig,
    addItem,
    removeItem,
    updateItem,
    updateLineStatus,
    setRefreshTimer,
    setTheme,
    setTimeDisplay,
    saveConfig,
  } = useConfigStore((state) => state);

  const listHandlers = (key: ListKey) => ({
    onUpdateColumnPositions: (index: number, col2: number, col3: number) =>
      updateItem(key, index, { col_2_position: col2, col_3_position: col3 }),
    onUpdateImportance: (index: number, importance: number) =>
      updateItem(key, index, { importance }),
    onRemoveItem: (index: number) => removeItem(key, index),
  });

  const router = useRouter();

  // Fetch config on page load
  useEffect(() => {
    fetchConfig().catch(() => {
      /* errors are handled in store */
    });
  }, [fetchConfig]);

  // Calculate total items for importance ordering
  const totalItems = Math.max(
    (config?.tfl_best_routes?.length || 0) +
      (config?.rail_departures?.length || 0) +
      (config?.tube_departures?.length || 0) +
      (config?.tfl_line_status?.enabled ? 1 : 0),
    1,
  );

  const [partialRoute, setPartialRoute] = useState(EMPTY_ROUTE);
  const [partialDeparture, setPartialDeparture] = useState(EMPTY_DEPARTURE);
  const [partialTubeDeparture, setPartialTubeDeparture] =
    useState(EMPTY_TUBE_DEPARTURE);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSidebarItem, setSelectedSidebarItem] =
    useState<TflStation | null>(null);
  const [tubeStationIds, setTubeStationIds] = useState<Set<string>>(new Set());

  const handleRouteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPartialRoute({ ...partialRoute, [e.target.name]: e.target.value });
  };

  const handleDepartureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPartialDeparture({
      ...partialDeparture,
      [e.target.name]: e.target.value,
    });
  };

  const handleTubeDepartureChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setPartialTubeDeparture({
      ...partialTubeDeparture,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      partialRoute.origin &&
      partialRoute.originNaPTANOrATCO &&
      partialRoute.destination &&
      partialRoute.destinationNaPTANOrATCO
    ) {
      addItem("tfl_best_routes", partialRoute);
      setPartialRoute(EMPTY_ROUTE);
    }
  };

  const handleAddDeparture = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      partialDeparture.origin &&
      partialDeparture.originCode &&
      partialDeparture.destination &&
      partialDeparture.destinationCode
    ) {
      addItem("rail_departures", partialDeparture);
      setPartialDeparture(EMPTY_DEPARTURE);
    }
  };

  const handleAddTubeDeparture = (e: React.FormEvent) => {
    e.preventDefault();
    if (partialTubeDeparture.stationName && partialTubeDeparture.stationId) {
      addItem("tube_departures", partialTubeDeparture);
      setPartialTubeDeparture(EMPTY_TUBE_DEPARTURE);
    }
  };

  const handleAddTubeDepartureFromSidebar = (
    stationName: string,
    stationId: string,
  ) => {
    addItem("tube_departures", { stationName, stationId });
  };

  return (
    <PageLayout title="SETTINGS" showNavigation={true}>
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-80 shrink-0">
          <TflStopSidebar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedSidebarItem={selectedSidebarItem}
            setSelectedSidebarItem={setSelectedSidebarItem}
            onTubeStationsChange={setTubeStationIds}
          />
        </div>

        {/* Main content */}
        <div className="flex-1 space-y-8">
          {/* Place Details */}
          {selectedSidebarItem !== null && (
            <PlaceDetails
              selectedSidebarItem={selectedSidebarItem}
              setPartialRoute={setPartialRoute}
              onAddTubeDeparture={handleAddTubeDepartureFromSidebar}
              isInTubeStations={
                tubeStationIds.size > 0 &&
                tubeStationIds.has(selectedSidebarItem.naptanID)
              }
            />
          )}
          {/* TfL Best Routes */}
          <SectionCard>
            <SectionHeading>⭐ TfL Best Routes</SectionHeading>
            <form onSubmit={handleAddRoute} className="space-y-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Origin"
                  name="origin"
                  value={partialRoute.origin}
                  onChange={handleRouteChange}
                  placeholder="e.g., King's Cross"
                  required
                />
                <InputField
                  label="Origin NaPTAN/ATCO"
                  name="originNaPTANOrATCO"
                  value={partialRoute.originNaPTANOrATCO}
                  onChange={handleRouteChange}
                  placeholder="e.g., 490G00000570"
                  required
                />
                <InputField
                  label="Destination"
                  name="destination"
                  value={partialRoute.destination}
                  onChange={handleRouteChange}
                  placeholder="e.g., London Bridge"
                  required
                />
                <InputField
                  label="Destination NaPTAN/ATCO"
                  name="destinationNaPTANOrATCO"
                  value={partialRoute.destinationNaPTANOrATCO}
                  onChange={handleRouteChange}
                  placeholder="e.g., 490G00000558"
                  required
                />
              </div>
              <Button type="submit" variant="success">
                Add TfL Route
              </Button>
            </form>

            <ItemList
              items={config?.tfl_best_routes || []}
              renderItemContent={(route) => (
                <span className="font-semibold">
                  {route.origin} → {route.destination}
                </span>
              )}
              {...listHandlers("tfl_best_routes")}
              getColumnPositions={(route) => ({
                col_2_position: route.col_2_position,
                col_3_position: route.col_3_position,
              })}
              getImportance={(route) => route.importance}
              totalItems={totalItems}
            />
          </SectionCard>

          {/* Rail Departures */}
          <SectionCard>
            <SectionHeading>🚂 Rail Departures</SectionHeading>
            <form onSubmit={handleAddDeparture} className="space-y-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Origin Station"
                  name="origin"
                  value={partialDeparture.origin}
                  onChange={handleDepartureChange}
                  placeholder="e.g., London Paddington"
                  required
                />
                <InputField
                  label="Origin Code"
                  name="originCode"
                  value={partialDeparture.originCode}
                  onChange={handleDepartureChange}
                  placeholder="e.g., PAD"
                  required
                />
                <InputField
                  label="Destination Station"
                  name="destination"
                  value={partialDeparture.destination}
                  onChange={handleDepartureChange}
                  placeholder="e.g., Reading"
                  required
                />
                <InputField
                  label="Destination Code"
                  name="destinationCode"
                  value={partialDeparture.destinationCode}
                  onChange={handleDepartureChange}
                  placeholder="e.g., RDG"
                  required
                />
              </div>
              <Button type="submit" variant="success">
                Add Rail Departure
              </Button>
            </form>

            <ItemList
              items={config?.rail_departures || []}
              renderItemContent={(departure) => (
                <div>
                  <span className="font-semibold">
                    {departure.origin} → {departure.destination}
                  </span>
                  <span className="text-muted ml-2">
                    ({departure.originCode} → {departure.destinationCode})
                  </span>
                </div>
              )}
              {...listHandlers("rail_departures")}
              getColumnPositions={(departure) => ({
                col_2_position: departure.col_2_position,
                col_3_position: departure.col_3_position,
              })}
              getImportance={(departure) => departure.importance}
              totalItems={totalItems}
            />
          </SectionCard>

          {/* Tube Departures */}
          <SectionCard>
            <SectionHeading>🚇 Tube Departures</SectionHeading>
            <form onSubmit={handleAddTubeDeparture} className="space-y-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Station Name"
                  name="stationName"
                  value={partialTubeDeparture.stationName}
                  onChange={handleTubeDepartureChange}
                  placeholder="e.g., King's Cross St. Pancras"
                  required
                />
                <InputField
                  label="Station ID"
                  name="stationId"
                  value={partialTubeDeparture.stationId}
                  onChange={handleTubeDepartureChange}
                  placeholder="e.g., 940GZZLUKSX"
                  required
                />
              </div>
              <Button type="submit" variant="success">
                Add Tube Station
              </Button>
            </form>

            <ItemList
              items={config?.tube_departures || []}
              renderItemContent={(departure) => (
                <div>
                  <span className="font-semibold">{departure.stationName}</span>
                </div>
              )}
              {...listHandlers("tube_departures")}
              getColumnPositions={(departure) => ({
                col_2_position: departure.col_2_position,
                col_3_position: departure.col_3_position,
              })}
              getImportance={(departure) => departure.importance}
              totalItems={totalItems}
            />
          </SectionCard>

          {/* TfL Line Status */}
          <SectionCard>
            <SectionHeading>🚇 TfL Line Status</SectionHeading>
            <div className="space-y-4">
              <Checkbox
                checked={config?.tfl_line_status?.enabled || false}
                onChange={(e) =>
                  updateLineStatus({ enabled: e.target.checked })
                }
                label="Enable TfL Line Status"
              />
              {config?.tfl_line_status?.enabled && (
                <PositionImportanceSelects
                  col2={config.tfl_line_status.col_2_position}
                  col3={config.tfl_line_status.col_3_position}
                  importance={config.tfl_line_status.importance}
                  totalItems={totalItems}
                  onChangePositions={(col2, col3) =>
                    updateLineStatus({
                      col_2_position: col2,
                      col_3_position: col3,
                    })
                  }
                  onChangeImportance={(importance) =>
                    updateLineStatus({ importance })
                  }
                />
              )}
            </div>
          </SectionCard>
          {/* Refresh Timer */}
          <SectionCard>
            <SectionHeading>🔄 Refresh Timer</SectionHeading>
            <div className="flex items-center gap-4">
              <InputField
                label="Refresh every (seconds)"
                value={String(
                  config?.refresh_timer || APP_CONSTANTS.DEFAULT_REFRESH_TIMER,
                )}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (!isNaN(value) && value > 0) {
                    setRefreshTimer(value);
                  }
                }}
                placeholder={String(APP_CONSTANTS.DEFAULT_REFRESH_TIMER)}
              />
            </div>
          </SectionCard>
          {/* Theme */}
          <SectionCard>
            <SectionHeading>🎨 Theme</SectionHeading>
            <div
              className="flex flex-wrap gap-4"
              role="radiogroup"
              aria-label="Theme"
            >
              {THEMES.map((theme) => {
                const sw = THEME_SWATCHES[theme];
                const selected = config?.theme === theme;
                return (
                  <button
                    key={theme}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTheme(theme)}
                    className={`w-32 rounded-lg border-2 p-2 text-left font-mono ${selected ? "border-accent" : "border-line"}`}
                  >
                    <span
                      className="block rounded px-2 py-3 text-sm font-bold"
                      style={{ background: sw.bg, color: sw.fg }}
                    >
                      12:34 <span style={{ color: sw.accent }}>On time</span>
                    </span>
                    <span className="mt-2 block text-sm text-fg">
                      {sw.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </SectionCard>
          {/* Time display */}
          <SectionCard>
            <SectionHeading>🕒 Train Times</SectionHeading>
            <div
              className="flex flex-wrap gap-4"
              role="radiogroup"
              aria-label="Show train times as"
            >
              {TIME_DISPLAYS.map((mode) => {
                const selected = config?.time_display === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTimeDisplay(mode)}
                    className={`w-32 rounded-lg border-2 p-2 text-left font-mono text-sm text-fg ${selected ? "border-accent" : "border-line"}`}
                  >
                    {TIME_DISPLAY_LABELS[mode]}
                  </button>
                );
              })}
            </div>
          </SectionCard>
          {/* Actions */}
          <SectionCard>
            <div className="flex gap-4 justify-center">
              <Button
                variant="primary"
                onClick={async () => {
                  await saveConfig();
                  router.push("/");
                }}
              >
                Save & Return Home
              </Button>
              <Button variant="secondary" onClick={() => router.push("/")}>
                Cancel
              </Button>
            </div>
          </SectionCard>
        </div>
      </div>
    </PageLayout>
  );
}
