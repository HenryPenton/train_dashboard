"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useConfigStore } from "../providers/config";
import { useLoadedConfig } from "../hooks/useLoadedConfig";
import { buildConfigItems } from "../utils/groupAndSortItems";
import { reloadPage } from "../utils/reloadPage";
import {
  ConfigItemComponents,
  renderConfigItem,
} from "../utils/renderConfigItem";
import EinkDepartures from "../components/eink/EinkDepartures";
import EinkArrivals from "../components/eink/EinkArrivals";
import EinkBestRoute from "../components/eink/EinkBestRoute";
import EinkLineStatus from "../components/eink/EinkLineStatus";
import { EinkMessage } from "../components/eink/EinkSection";

const MIN_EINK_REFRESH_SECONDS = 60;

const COMPONENTS: ConfigItemComponents = {
  rail_departure: EinkDepartures,
  tfl_best_route: EinkBestRoute,
  tube_departure: EinkArrivals,
  tfl_line_status: EinkLineStatus,
};

export default function EinkPage() {
  const lastRefreshTimeStamp = useConfigStore(
    (state) => state.lastRefreshTimeStamp,
  );
  const { config, configLoading } = useLoadedConfig();

  const refreshSeconds = Math.max(
    MIN_EINK_REFRESH_SECONDS,
    config?.refresh_timer ?? MIN_EINK_REFRESH_SECONDS,
  );

  // A full page reload gives the e-ink panel a clean redraw, so use it
  // instead of re-rendering cards in place.
  useEffect(() => {
    if (configLoading) return;
    const timer = setTimeout(reloadPage, refreshSeconds * 1000);
    return () => clearTimeout(timer);
  }, [configLoading, refreshSeconds]);

  const items = buildConfigItems(config).sort(
    (a, b) => a.importance - b.importance,
  );

  const updated = lastRefreshTimeStamp
    ? new Date(lastRefreshTimeStamp).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <main>
      {!configLoading && (
        <meta httpEquiv="refresh" content={String(refreshSeconds)} />
      )}
      <h1 className="eink-title">Train &amp; Tube Status</h1>

      {configLoading && <EinkMessage>Loading configuration...</EinkMessage>}
      {!configLoading && items.length === 0 && (
        <EinkMessage>
          Nothing configured yet. Add routes in Settings.
        </EinkMessage>
      )}
      {!configLoading &&
        items.map((item, i) =>
          renderConfigItem(item, `item-${i}`, COMPONENTS, config.time_display),
        )}

      <p className="eink-footer">
        {updated && <>Updated {updated}. </>}
        Refreshes every {refreshSeconds}s. <Link href="/">Standard view</Link>
      </p>
    </main>
  );
}
