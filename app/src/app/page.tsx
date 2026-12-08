"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConfigStore } from "./providers/config";
import PageLayout from "./components/layout/PageLayout";
import Loading from "./components/common/Loading";
import TrainDepartures from "./components/sections/TrainDepartures";
import TflArrivals from "./components/sections/TflArrivals";
import TflBestRoute from "./components/sections/TflBestRoute";
import TflLineStatus from "./components/sections/TflLineStatus";
import SectionCard from "./components/common/SectionCard";
import SectionHeading from "./components/common/SectionHeading";
import { ConfigType } from "./stores/config";
import { useLoadedConfig } from "./hooks/useLoadedConfig";
import { buildConfigItems, groupAndSortItems } from "./utils/groupAndSortItems";
import {
  ConfigItemComponents,
  renderConfigItem,
} from "./utils/renderConfigItem";

const COMPONENTS: ConfigItemComponents = {
  rail_departure: TrainDepartures,
  tfl_best_route: TflBestRoute,
  tube_departure: TflArrivals,
  tfl_line_status: TflLineStatus,
};

const isConfigBlank = (config: ConfigType | null) => {
  if (!config) return true;

  const hasRailDepartures = config.rail_departures?.length > 0;
  const hasTflRoutes = config.tfl_best_routes?.length > 0;
  const hasTubeDepartures = config.tube_departures?.length > 0;
  const hasTflLineStatus = config.tfl_line_status?.enabled;

  return (
    !hasRailDepartures &&
    !hasTflRoutes &&
    !hasTubeDepartures &&
    !hasTflLineStatus
  );
};

export default function Home() {
  const { lastRefreshTimeStamp, forceRefresh } = useConfigStore(
    (state) => state,
  );
  const { config, configLoading } = useLoadedConfig();

  const [screenSize, setScreenSize] = useState<"mobile" | "tablet" | "desktop">(
    "mobile",
  );

  useEffect(() => {
    const checkScreenSize = () => {
      if (window.innerWidth >= 1536) {
        setScreenSize("desktop");
      } else if (window.innerWidth >= 1024) {
        setScreenSize("tablet");
      } else {
        setScreenSize("mobile");
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    if (!config?.refresh_timer) return;
    const interval = setInterval(() => {
      forceRefresh();
    }, config.refresh_timer * 1000);
    return () => clearInterval(interval);
  }, [config?.refresh_timer, forceRefresh]);

  const allConfigItems = buildConfigItems(config);

  const getColumnCount = () => {
    switch (screenSize) {
      case "desktop":
        return 3;
      case "tablet":
        return 2;
      case "mobile":
        return 1;
      default:
        return 1;
    }
  };

  const numColumns = getColumnCount();
  const columns = groupAndSortItems(allConfigItems, numColumns);

  if (configLoading) {
    return (
      <PageLayout
        title="LIVE TRAIN &amp; TUBE STATUS"
        lastRefreshTimeStamp={lastRefreshTimeStamp}
        showNavigation={true}
      >
        <div className="max-w-4xl mx-auto">
          <Loading message="Loading configuration..." />
        </div>
      </PageLayout>
    );
  }

  if (isConfigBlank(config)) {
    return (
      <PageLayout
        title="LIVE TRAIN &amp; TUBE STATUS"
        lastRefreshTimeStamp={lastRefreshTimeStamp}
        showNavigation={true}
      >
        <div className="flex items-center justify-center min-h-[60vh]">
          <SectionCard className="max-w-2xl text-center p-8">
            <SectionHeading className="mb-6 text-3xl">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-blue-400 bg-clip-text text-transparent font-bold">
                Welcome to Train Dashboard!
              </span>
            </SectionHeading>
            <p className="text-fg-soft text-lg mb-8 leading-relaxed">
              To get started, you&apos;ll need to configure your train and tube
              routes, departures, and line status preferences in the settings
              page.
            </p>
            <Link
              href="/settings"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 text-lg"
            >
              Go to Settings
            </Link>
            <p className="text-muted text-sm mt-6">
              You can access settings anytime by clicking the link in the
              navigation footer.
            </p>
          </SectionCard>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="LIVE TRAIN &amp; TUBE STATUS"
      lastRefreshTimeStamp={lastRefreshTimeStamp}
      showNavigation={true}
    >
      <div className="flex gap-10 w-full justify-evenly">
        {columns.map((column, columnIndex) => (
          <div
            key={`column-${columnIndex}`}
            className="flex flex-col gap-8 flex-1 max-w-md"
          >
            {column.map((configItem, itemIndex) => {
              const key = `col-${columnIndex}-item-${itemIndex}-${lastRefreshTimeStamp}`;
              return renderConfigItem(
                configItem,
                key,
                COMPONENTS,
                config.time_display,
              );
            })}
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
