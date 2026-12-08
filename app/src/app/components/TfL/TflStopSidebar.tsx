import { useEffect, useMemo } from "react";
import { APP_CONSTANTS } from "../../constants/app";
import { useFetch } from "../../hooks/useFetch";
import Sidebar from "../common/lists/Sidebar";
import TfLStationSidebarListItem from "./lists/TfLStationSidebarListItem";
import type { TflStation } from "../../types/tfl";

interface TflStopSidebarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedSidebarItem: TflStation | null;
  setSelectedSidebarItem: (item: TflStation | null) => void;
  onTubeStationsChange?: (tubeStationIds: Set<string>) => void;
}

export default function TflStopSidebar({
  searchTerm,
  setSearchTerm,
  selectedSidebarItem,
  setSelectedSidebarItem,
  onTubeStationsChange,
}: TflStopSidebarProps) {
  const { data: sidebarItems } = useFetch<TflStation[]>(
    APP_CONSTANTS.API_ENDPOINTS.TFL_STATION_CODES,
  );
  const { data: tubeStations } = useFetch<TflStation[]>(
    `${APP_CONSTANTS.API_ENDPOINTS.TFL_STATION_CODES}?station_type=tube`,
  );

  useEffect(() => {
    if (tubeStations && onTubeStationsChange) {
      const tubeStationIds = new Set(
        tubeStations.map((station) => station.naptanID),
      );
      onTubeStationsChange(tubeStationIds);
    }
  }, [tubeStations, onTubeStationsChange]);

  const filteredSidebarItems = useMemo(
    () =>
      sidebarItems?.filter(
        (item) =>
          item.CommonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.naptanID.toLowerCase().includes(searchTerm.toLowerCase()),
      ) || [],
    [sidebarItems, searchTerm],
  );

  return (
    <Sidebar<TflStation>
      items={filteredSidebarItems}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      selectedId={selectedSidebarItem?.naptanID ?? null}
      setSelectedId={(id) => {
        const found =
          sidebarItems?.find((item) => item.naptanID === id) || null;
        setSelectedSidebarItem(found);
      }}
      renderItem={(item, selectedId, onClick) => (
        <TfLStationSidebarListItem
          key={item.naptanID}
          item={item}
          matchingId={selectedId}
          onClick={onClick}
        />
      )}
      title="🚉 TfL Stations"
    />
  );
}
