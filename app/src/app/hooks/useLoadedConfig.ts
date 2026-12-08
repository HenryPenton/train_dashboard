import { useEffect, useState } from "react";
import { useConfigStore } from "../providers/config";

/**
 * Fetches the config once on mount and reports whether that first load is
 * still in flight.
 */
export function useLoadedConfig() {
  const config = useConfigStore((state) => state.config);
  const fetchConfig = useConfigStore((state) => state.fetchConfig);
  const [configLoading, setConfigLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchConfig().finally(() => {
      if (mounted) setConfigLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [fetchConfig]);

  return { config, configLoading };
}
