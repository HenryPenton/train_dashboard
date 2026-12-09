import { act, render, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { ConfigStoreProvider, useConfigStore } from "../config";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ConfigStoreProvider>{children}</ConfigStoreProvider>
);

const mockConfigResponse = (theme: string) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      tfl_best_routes: [],
      rail_departures: [],
      tube_departures: [],
      tfl_line_status: {},
      refresh_timer: 300,
      theme,
      time_display: "departure",
    }),
  }) as unknown as typeof fetch;
};

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useConfigStore", () => {
  it("throws when used outside the provider", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useConfigStore((s) => s.config))).toThrow(
      "useConfigStore must be used within ConfigStoreProvider",
    );
  });

  it("returns the selected slice inside the provider", () => {
    const { result } = renderHook(
      () => useConfigStore((s) => s.lastRefreshTimeStamp),
      { wrapper },
    );
    expect(result.current).toBe("");
  });

  it("renders its children", () => {
    const { getByText } = render(
      <ConfigStoreProvider>
        <p>child</p>
      </ConfigStoreProvider>,
    );
    expect(getByText("child")).toBeInTheDocument();
  });
});

describe("ThemeApplier", () => {
  it("does not touch the theme before the config has loaded", () => {
    document.documentElement.dataset.theme = "cached";
    renderHook(() => useConfigStore((s) => s.config.theme), { wrapper });

    expect(document.documentElement.dataset.theme).toBe("cached");
    expect(localStorage.getItem("theme")).toBeNull();
  });

  it("applies and stores the theme after fetchConfig resolves", async () => {
    mockConfigResponse("retro");
    const { result } = renderHook(
      () => useConfigStore((s) => s.fetchConfig),
      { wrapper },
    );

    await act(async () => {
      await result.current();
    });

    expect(document.documentElement.dataset.theme).toBe("retro");
    expect(localStorage.getItem("theme")).toBe("retro");
  });

  it("updates the theme when setTheme is called after loading", async () => {
    mockConfigResponse("dark");
    const { result } = renderHook(
      () => ({
        fetchConfig: useConfigStore((s) => s.fetchConfig),
        setTheme: useConfigStore((s) => s.setTheme),
      }),
      { wrapper },
    );
    await act(async () => {
      await result.current.fetchConfig();
    });
    expect(document.documentElement.dataset.theme).toBe("dark");

    act(() => result.current.setTheme("light"));

    await waitFor(() =>
      expect(document.documentElement.dataset.theme).toBe("light"),
    );
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("does not throw when localStorage.setItem throws", async () => {
    mockConfigResponse("light");
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const { result } = renderHook(
      () => useConfigStore((s) => s.fetchConfig),
      { wrapper },
    );

    await act(async () => {
      await result.current();
    });

    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
