import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Settings from "../page";
import { useConfigStore } from "../../providers/config";
import { APP_CONSTANTS } from "../../constants/app";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));
jest.mock("../../providers/config");

// Stub the sidebar with buttons that drive the page's callbacks. PlaceDetails
// stays real so the sidebar -> details -> form flow is tested together.
jest.mock("../../components/TfL/TflStopSidebar", () => ({
  __esModule: true,
  default: ({
    setSelectedSidebarItem,
    onTubeStationsChange,
  }: {
    setSelectedSidebarItem: (s: unknown) => void;
    onTubeStationsChange: (ids: Set<string>) => void;
  }) => (
    <div>
      <button
        onClick={() =>
          setSelectedSidebarItem({
            commonName: "Victoria",
            naptanID: "940GZZLUVIC",
          })
        }
      >
        pick-station
      </button>
      <button onClick={() => onTubeStationsChange(new Set(["940GZZLUVIC"]))}>
        mark-as-tube
      </button>
    </div>
  ),
}));

const mockUseConfigStore = useConfigStore as jest.Mock;

const item = { col_2_position: 1, col_3_position: 1, importance: 1 };
const lineStatus = (enabled: boolean) => ({ ...item, enabled });

const baseConfig = {
  tfl_best_routes: [] as unknown[],
  rail_departures: [] as unknown[],
  tube_departures: [] as unknown[],
  tfl_line_status: lineStatus(false),
  refresh_timer: 120,
  theme: "dark",
  time_display: "departure",
};

const populatedConfig = {
  ...baseConfig,
  tfl_best_routes: [
    {
      ...item,
      origin: "RO",
      originNaPTANOrATCO: "R1",
      destination: "RD",
      destinationNaPTANOrATCO: "R2",
    },
  ],
  rail_departures: [
    {
      ...item,
      origin: "PO",
      originCode: "P1",
      destination: "PD",
      destinationCode: "P2",
    },
  ],
  tube_departures: [{ ...item, stationName: "TS", stationId: "T1" }],
};

function setup(
  config: Record<string, unknown> = baseConfig,
  fetchConfig: jest.Mock = jest.fn().mockResolvedValue(undefined),
) {
  const actions = {
    fetchConfig,
    addItem: jest.fn(),
    removeItem: jest.fn(),
    updateItem: jest.fn(),
    updateLineStatus: jest.fn(),
    setRefreshTimer: jest.fn(),
    setTheme: jest.fn(),
    setTimeDisplay: jest.fn(),
    saveConfig: jest.fn().mockResolvedValue(undefined),
  };
  mockUseConfigStore.mockImplementation((selector: (s: unknown) => unknown) =>
    selector({ config, ...actions }),
  );
  render(<Settings />);
  return actions;
}

const type = (name: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name }), {
    target: { value },
  });

const submit = (buttonName: string) =>
  fireEvent.submit(
    screen.getByRole("button", { name: buttonName }).closest("form")!,
  );

const sectionOf = (heading: string) =>
  screen.getByText(heading).parentElement as HTMLElement;

beforeEach(() => mockPush.mockClear());

describe("Settings page", () => {
  it("calls fetchConfig on mount and swallows a rejection", async () => {
    const fetchConfig = jest.fn().mockRejectedValue(new Error("nope"));
    setup(baseConfig, fetchConfig);
    expect(fetchConfig).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.getByText("SETTINGS")).toBeInTheDocument(),
    );
  });

  describe("add forms", () => {
    const cases = [
      {
        name: "TfL route",
        button: "Add TfL Route",
        key: "tfl_best_routes",
        fields: {
          Origin: "King's Cross",
          "Origin NaPTAN/ATCO": "O1",
          Destination: "London Bridge",
          "Destination NaPTAN/ATCO": "D1",
        },
        item: {
          origin: "King's Cross",
          originNaPTANOrATCO: "O1",
          destination: "London Bridge",
          destinationNaPTANOrATCO: "D1",
        },
      },
      {
        name: "rail departure",
        button: "Add Rail Departure",
        key: "rail_departures",
        fields: {
          "Origin Station": "Paddington",
          "Origin Code": "PAD",
          "Destination Station": "Reading",
          "Destination Code": "RDG",
        },
        item: {
          origin: "Paddington",
          originCode: "PAD",
          destination: "Reading",
          destinationCode: "RDG",
        },
      },
      {
        name: "tube station",
        button: "Add Tube Station",
        key: "tube_departures",
        fields: { "Station Name": "Bank", "Station ID": "940GZZLUBNK" },
        item: { stationName: "Bank", stationId: "940GZZLUBNK" },
      },
    ];

    it.each(cases)(
      "$name: submitting a complete form calls addItem and clears it",
      ({ button, key, fields, item }) => {
        const { addItem } = setup();
        for (const [label, value] of Object.entries(fields)) type(label, value);

        submit(button);

        expect(addItem).toHaveBeenCalledWith(key, item);
        for (const label of Object.keys(fields)) {
          expect(screen.getByRole("textbox", { name: label })).toHaveValue("");
        }
      },
    );

    it.each(cases)(
      "$name: a missing field means addItem is not called",
      ({ button, fields }) => {
        const { addItem } = setup();
        const labels = Object.keys(fields);
        // fill all but the last field
        for (const label of labels.slice(0, -1)) type(label, "x");

        submit(button);

        expect(addItem).not.toHaveBeenCalled();
        expect(screen.getByRole("textbox", { name: labels[0] })).toHaveValue(
          "x",
        );
      },
    );
  });

  describe("configured item lists", () => {
    it.each([
      ["⭐ TfL Best Routes", "tfl_best_routes"],
      ["🚂 Rail Departures", "rail_departures"],
      ["🚇 Tube Departures", "tube_departures"],
    ])("%s wires remove / position / importance to %s", (heading, key) => {
      const actions = setup(populatedConfig);
      const section = within(sectionOf(heading));

      fireEvent.click(section.getByRole("button", { name: "Remove" }));
      expect(actions.removeItem).toHaveBeenCalledWith(key, 0);

      const [col2, col3, importance] = section.getAllByRole("combobox");
      fireEvent.change(col2, { target: { value: "2" } });
      expect(actions.updateItem).toHaveBeenLastCalledWith(key, 0, {
        col_2_position: 2,
        col_3_position: 1,
      });
      fireEvent.change(col3, { target: { value: "3" } });
      expect(actions.updateItem).toHaveBeenLastCalledWith(key, 0, {
        col_2_position: 1,
        col_3_position: 3,
      });
      fireEvent.change(importance, { target: { value: "3" } });
      expect(actions.updateItem).toHaveBeenLastCalledWith(key, 0, {
        importance: 3,
      });
    });
  });

  describe("sidebar and PlaceDetails", () => {
    it("selecting a station shows PlaceDetails", () => {
      setup();
      expect(screen.queryByText(/Place Details/)).not.toBeInTheDocument();
      fireEvent.click(screen.getByText("pick-station"));
      expect(screen.getByText(/Place Details/)).toBeInTheDocument();
      expect(screen.getByText("940GZZLUVIC")).toBeInTheDocument();
    });

    it("Set as Origin / Destination fill in the route form", () => {
      setup();
      fireEvent.click(screen.getByText("pick-station"));

      fireEvent.click(screen.getByText(/Set as Origin/));
      expect(screen.getByRole("textbox", { name: "Origin" })).toHaveValue(
        "Victoria",
      );
      expect(
        screen.getByRole("textbox", { name: "Origin NaPTAN/ATCO" }),
      ).toHaveValue("940GZZLUVIC");

      fireEvent.click(screen.getByText(/Set as Destination/));
      expect(screen.getByRole("textbox", { name: "Destination" })).toHaveValue(
        "Victoria",
      );
      expect(
        screen.getByRole("textbox", { name: "Destination NaPTAN/ATCO" }),
      ).toHaveValue("940GZZLUVIC");
    });

    it("offers 'Add to Tube Departures' only for a tube station", () => {
      const { addItem } = setup();
      fireEvent.click(screen.getByText("pick-station"));
      expect(
        screen.queryByText(/Add to Tube Departures/),
      ).not.toBeInTheDocument();

      fireEvent.click(screen.getByText("mark-as-tube"));
      fireEvent.click(screen.getByText(/Add to Tube Departures/));

      expect(addItem).toHaveBeenCalledWith("tube_departures", {
        stationName: "Victoria",
        stationId: "940GZZLUVIC",
      });
    });
  });

  describe("TfL line status", () => {
    it("the checkbox calls updateLineStatus({ enabled })", () => {
      const { updateLineStatus } = setup();
      fireEvent.click(
        screen.getByRole("checkbox", { name: "Enable TfL Line Status" }),
      );
      expect(updateLineStatus).toHaveBeenCalledWith({ enabled: true });
    });

    it("shows the selects only when enabled", () => {
      setup();
      expect(
        within(sectionOf("🚇 TfL Line Status")).queryAllByRole("combobox"),
      ).toHaveLength(0);
    });

    it("select changes call updateLineStatus", () => {
      const { updateLineStatus } = setup({
        ...baseConfig,
        tfl_line_status: lineStatus(true),
      });
      const [col2, col3, importance] = within(
        sectionOf("🚇 TfL Line Status"),
      ).getAllByRole("combobox");

      fireEvent.change(col2, { target: { value: "2" } });
      expect(updateLineStatus).toHaveBeenLastCalledWith({
        col_2_position: 2,
        col_3_position: 1,
      });
      fireEvent.change(col3, { target: { value: "3" } });
      expect(updateLineStatus).toHaveBeenLastCalledWith({
        col_2_position: 1,
        col_3_position: 3,
      });
      fireEvent.change(importance, { target: { value: "1" } });
      expect(updateLineStatus).toHaveBeenLastCalledWith({ importance: 1 });
    });
  });

  describe("refresh timer", () => {
    const input = () =>
      screen.getByRole("textbox", { name: "Refresh every (seconds)" });

    it("a positive integer calls setRefreshTimer", () => {
      const { setRefreshTimer } = setup();
      fireEvent.change(input(), { target: { value: "45" } });
      expect(setRefreshTimer).toHaveBeenCalledWith(45);
    });

    it.each([["0"], ["-5"], ["abc"]])("ignores %p", (value) => {
      const { setRefreshTimer } = setup();
      fireEvent.change(input(), { target: { value } });
      expect(setRefreshTimer).not.toHaveBeenCalled();
    });

    it.each([[0], [undefined]])(
      "shows the default when refresh_timer is %p",
      (refresh_timer) => {
        setup({ ...baseConfig, refresh_timer });
        expect(input()).toHaveValue(
          String(APP_CONSTANTS.DEFAULT_REFRESH_TIMER),
        );
        expect(input()).toHaveAttribute(
          "placeholder",
          String(APP_CONSTANTS.DEFAULT_REFRESH_TIMER),
        );
      },
    );

    it("shows the configured value", () => {
      setup();
      expect(input()).toHaveValue("120");
    });
  });

  it("theme radios call setTheme and mark the current theme", () => {
    const { setTheme } = setup({ ...baseConfig, theme: "light" });
    expect(screen.getByRole("radio", { name: /Light/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: /Dark/ })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    fireEvent.click(screen.getByRole("radio", { name: /Retro/ }));
    expect(setTheme).toHaveBeenCalledWith("retro");
  });

  it("train-times radios call setTimeDisplay and mark the current mode", () => {
    const { setTimeDisplay } = setup();
    expect(screen.getByRole("radio", { name: "Departure" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    fireEvent.click(screen.getByRole("radio", { name: "Arrival" }));
    expect(setTimeDisplay).toHaveBeenCalledWith("arrival");
  });

  describe("actions", () => {
    it("Save & Return Home awaits saveConfig, then goes home", async () => {
      let finishSave!: () => void;
      const actions = setup();
      actions.saveConfig.mockImplementation(
        () => new Promise<void>((r) => (finishSave = r)),
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Save & Return Home" }),
      );
      expect(actions.saveConfig).toHaveBeenCalled();
      expect(mockPush).not.toHaveBeenCalled();

      finishSave();
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/"));
    });

    it("Cancel goes home without saving", () => {
      const { saveConfig } = setup();
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
      expect(mockPush).toHaveBeenCalledWith("/");
      expect(saveConfig).not.toHaveBeenCalled();
    });
  });

  describe("importance options", () => {
    const optionLabels = (heading: string) =>
      Array.from(
        (
          within(sectionOf(heading)).getAllByRole(
            "combobox",
          )[2] as HTMLSelectElement
        ).options,
      ).map((o) => o.textContent);

    it("counts every configured item, without disabled line status", () => {
      setup(populatedConfig);
      expect(optionLabels("⭐ TfL Best Routes")).toEqual([
        "1 (Highest)",
        "2",
        "3 (Lowest)",
      ]);
    });

    it("counts line status when it is enabled", () => {
      setup({ ...populatedConfig, tfl_line_status: lineStatus(true) });
      expect(optionLabels("⭐ TfL Best Routes")).toHaveLength(4);
    });
  });
});
