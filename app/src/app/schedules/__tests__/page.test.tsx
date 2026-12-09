import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Schedules from "../page";
import { useFetch } from "../../hooks/useFetch";
import type { Schedule } from "../../components/schedules/ScheduleItem";

jest.mock("../../hooks/useFetch");

// Stub the station sidebar with a button that selects a station.
jest.mock("../../components/TfL/TflStopSidebar", () => ({
  __esModule: true,
  default: ({
    setSelectedSidebarItem,
  }: {
    setSelectedSidebarItem: (s: unknown) => void;
  }) => (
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
  ),
}));

// The three schedule components below render the real component and add raw
// controls beside it, for two things the real UI cannot do:
//  - jsdom sanitises <input type="time"> values, so "25:00" can never be typed
//    into the real inputs. The raw text inputs let tests send an invalid time.
//  - the list disables Edit/Duplicate/Remove while a row is being edited, so
//    the page's editing-index adjustments can't be reached through its buttons.
//    The direct-* buttons call the page's handlers regardless.
jest.mock("../../components/schedules/ScheduleForm", () => {
  type Props = React.ComponentProps<
    typeof import("../../components/schedules/ScheduleForm").default
  >;
  const actual = jest.requireActual("../../components/schedules/ScheduleForm");
  const Real = actual.default;
  return {
    __esModule: true,
    ...actual,
    default: (props: Props) => (
      <div>
        <Real {...props} />
        <input aria-label="raw time" name="time" onChange={props.onChange} />
      </div>
    ),
  };
});
jest.mock("../../components/schedules/ScheduleItem", () => {
  type Props = React.ComponentProps<
    typeof import("../../components/schedules/ScheduleItem").default
  >;
  const actual = jest.requireActual("../../components/schedules/ScheduleItem");
  const Real = actual.default;
  return {
    __esModule: true,
    ...actual,
    default: (props: Props) => (
      <div>
        <Real {...props} />
        {props.isEditing && (
          <input
            aria-label="raw edit time"
            onChange={(e) => props.onTimeChange(e.target.value)}
          />
        )}
      </div>
    ),
  };
});
jest.mock("../../components/schedules/SchedulesList", () => {
  type Props = React.ComponentProps<
    typeof import("../../components/schedules/SchedulesList").default
  >;
  const actual = jest.requireActual("../../components/schedules/SchedulesList");
  const Real = actual.default;
  return {
    __esModule: true,
    ...actual,
    default: (props: Props) => (
      <div>
        <Real {...props} />
        {props.schedules.schedules.map((_, i) => (
          <span key={i}>
            <button onClick={() => props.onRemoveSchedule(i)}>
              direct-remove-{i}
            </button>
            <button onClick={() => props.onDuplicateSchedule?.(i)}>
              direct-duplicate-{i}
            </button>
          </span>
        ))}
      </div>
    ),
  };
});

const mockUseFetch = useFetch as jest.Mock;

const rail: Schedule = {
  type: "rail_departure",
  day_of_week: "mon",
  time: "08:00",
  from_station_name: "Alpha",
  from_station_code: "AAA",
  to_station_name: "Beta",
  to_station_code: "BBB",
};
const tube: Schedule = {
  type: "tube_line_status",
  day_of_week: "tue",
  time: "09:00",
};
const route: Schedule = {
  type: "best_route",
  day_of_week: "wed",
  time: "10:00",
  from_name: "Gamma",
  from_code: "GGG",
  to_name: "Delta",
  to_code: "DDD",
};
const three = [rail, tube, route];

const loaded = (schedules: Schedule[]) =>
  mockUseFetch.mockReturnValue({
    data: { schedules },
    loading: false,
    error: null,
  });

let fetchMock: jest.Mock;
let consoleError: jest.SpyInstance;

beforeEach(() => {
  fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ status: "ok" }),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  consoleError.mockRestore();
});

// ---- helpers ---------------------------------------------------------------

const sectionOf = (heading: string) =>
  screen.getByText(heading).parentElement as HTMLElement;
const formSection = () => within(sectionOf("📅 Add New Schedule"));
const listSection = () => within(sectionOf("📋 Current Schedules"));
const rows = () =>
  Array.from(
    sectionOf("📋 Current Schedules").querySelector(".space-y-3")?.children ??
      [],
  ) as HTMLElement[];
const row = (i: number) => within(rows()[i]);

const click = (el: HTMLElement) => fireEvent.click(el);
const direct = (kind: "remove" | "duplicate", i: number) =>
  click(screen.getByText(`direct-${kind}-${i}`));
const submitForm = () =>
  fireEvent.submit(
    screen.getByRole("button", { name: "Add Schedule" }).closest("form")!,
  );
const field = (label: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: label }), {
    target: { value },
  });
const setTime = (value: string) =>
  fireEvent.change(
    sectionOf("📅 Add New Schedule").querySelector('input[type="time"]')!,
    { target: { value } },
  );
const rawTime = (value: string) =>
  fireEvent.change(screen.getByLabelText("raw time"), { target: { value } });
const pickDay = (scope: ReturnType<typeof within>, day: string) =>
  click(scope.getByRole("checkbox", { name: new RegExp(`^${day} `, "i") }));
const chooseType = (type: string) =>
  fireEvent.change(screen.getByRole("combobox"), { target: { value: type } });
const saveButton = () =>
  screen.getByRole("button", { name: /Save Schedules|Saving/ });

const fillRail = () => {
  field("From Station Name", "Paddington");
  field("From Station Code", "PAD");
  field("To Station Name", "Reading");
  field("To Station Code", "RDG");
};
const fillRoute = () => {
  field("From Place Name", "King's Cross");
  field("From Code", "KGX");
  field("To Place Name", "London Bridge");
  field("To Code", "LBG");
};

// ---- tests -----------------------------------------------------------------

describe("loading and error", () => {
  it("shows 'Loading schedules...' while fetching", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: true, error: null });
    render(<Schedules />);
    expect(screen.getByText("Loading schedules...")).toBeInTheDocument();
  });

  it("shows ErrorDisplay when the GET fails", () => {
    mockUseFetch.mockReturnValue({ data: null, loading: false, error: "boom" });
    render(<Schedules />);
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it("lists the fetched schedules", () => {
    loaded(three);
    render(<Schedules />);
    expect(rows()).toHaveLength(3);
    expect(listSection().getByText("From Alpha to Beta")).toBeInTheDocument();
    expect(
      listSection().getByText("TfL Line Status Overview"),
    ).toBeInTheDocument();
    expect(listSection().getByText("From Gamma to Delta")).toBeInTheDocument();
  });

  it("shows the selected station's details without buttons", () => {
    loaded([]);
    render(<Schedules />);
    click(screen.getByText("pick-station"));
    expect(screen.getByText("940GZZLUVIC")).toBeInTheDocument();
    expect(screen.queryByText(/Set as Origin/)).not.toBeInTheDocument();
  });
});

describe("add-schedule validation", () => {
  beforeEach(() => {
    loaded([]);
    render(<Schedules />);
  });

  it.each([["25:00"], ["8:7"]])("rejects the invalid time %s", (time) => {
    rawTime(time);
    submitForm();
    expect(
      screen.getByText(/valid 24-hour format \(HH:MM/),
    ).toBeInTheDocument();
  });

  it("requires at least one day", () => {
    setTime("08:30");
    submitForm();
    expect(
      screen.getByText("Please select at least one day of the week"),
    ).toBeInTheDocument();
  });

  it("rail_departure lists every missing field, including Time", () => {
    pickDay(formSection(), "mon");
    submitForm();
    expect(
      screen.getByText(
        "Please fill in the following required fields: From Station Name, From Station Code, To Station Name, To Station Code, Time",
      ),
    ).toBeInTheDocument();
  });

  it("rail_departure leaves Time off the list when it is set", () => {
    pickDay(formSection(), "mon");
    setTime("08:30");
    field("From Station Name", "Paddington");
    submitForm();
    expect(
      screen.getByText(
        "Please fill in the following required fields: From Station Code, To Station Name, To Station Code",
      ),
    ).toBeInTheDocument();
  });

  it("tube_line_status asks for a time when it is empty", () => {
    chooseType("tube_line_status");
    pickDay(formSection(), "mon");
    submitForm();
    expect(screen.getByText("Please enter a time")).toBeInTheDocument();
  });

  it("best_route lists every missing field, including Time", () => {
    chooseType("best_route");
    pickDay(formSection(), "mon");
    submitForm();
    expect(
      screen.getByText(
        "Please fill in the following required fields: From Place Name, From Code, To Place Name, To Code, Time",
      ),
    ).toBeInTheDocument();
  });

  it("adds a valid rail departure and resets the form", () => {
    pickDay(formSection(), "mon");
    pickDay(formSection(), "fri");
    setTime("07:45");
    fillRail();
    submitForm();

    expect(rows()).toHaveLength(1);
    expect(row(0).getByText("From Paddington to Reading")).toBeInTheDocument();
    expect(row(0).getByText(/mon, fri at 07:45/)).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "From Station Name" }),
    ).toHaveValue("");
    expect(
      sectionOf("📅 Add New Schedule").querySelector('input[type="time"]'),
    ).toHaveValue("");
    expect(
      formSection().getByRole("checkbox", { name: /^Mon - not selected/ }),
    ).not.toBeChecked();
  });

  it("adds a valid tube line status schedule", () => {
    chooseType("tube_line_status");
    pickDay(formSection(), "sun");
    setTime("06:00");
    submitForm();

    expect(rows()).toHaveLength(1);
    expect(row(0).getByText("TfL Line Status Overview")).toBeInTheDocument();
    expect(row(0).getByText(/sun at 06:00/)).toBeInTheDocument();
  });

  it("adds a valid best route", () => {
    chooseType("best_route");
    pickDay(formSection(), "sat");
    setTime("12:30");
    fillRoute();
    submitForm();

    expect(rows()).toHaveLength(1);
    expect(
      row(0).getByText("From King's Cross to London Bridge"),
    ).toBeInTheDocument();
  });

  it("typing in a field clears the validation error", () => {
    submitForm();
    expect(screen.getByText(/select at least one day/)).toBeInTheDocument();
    field("From Station Name", "P");
    expect(
      screen.queryByText(/select at least one day/),
    ).not.toBeInTheDocument();
  });

  it("changing the days clears the validation error", () => {
    submitForm();
    expect(screen.getByText(/select at least one day/)).toBeInTheDocument();
    pickDay(formSection(), "mon");
    expect(
      screen.queryByText(/select at least one day/),
    ).not.toBeInTheDocument();
  });
});

describe("remove and duplicate while editing", () => {
  beforeEach(() => {
    loaded(three);
    render(<Schedules />);
  });

  const confirmButtonRowIndex = () =>
    rows().findIndex((r) => within(r).queryByText("Confirm Changes"));

  it("removing the schedule being edited cancels the edit", () => {
    click(row(1).getByText("Edit"));
    expect(confirmButtonRowIndex()).toBe(1);

    direct("remove", 1);

    expect(rows()).toHaveLength(2);
    expect(confirmButtonRowIndex()).toBe(-1);
    expect(
      screen.queryByText("TfL Line Status Overview"),
    ).not.toBeInTheDocument();
  });

  it("removing a schedule above the edited one shifts the editing index down", () => {
    click(row(2).getByText("Edit"));

    direct("remove", 0);

    expect(rows()).toHaveLength(2);
    expect(confirmButtonRowIndex()).toBe(1);
    expect(row(1).getByText("From Gamma to Delta")).toBeInTheDocument();
  });

  it("removing a schedule below the edited one leaves the editing index", () => {
    click(row(0).getByText("Edit"));
    direct("remove", 2);
    expect(confirmButtonRowIndex()).toBe(0);
  });

  it("duplicating puts a copy straight after the original", () => {
    direct("duplicate", 1);

    expect(rows()).toHaveLength(4);
    expect(rows().map((r) => r.textContent)).toEqual([
      expect.stringContaining("From Alpha to Beta"),
      expect.stringContaining("TfL Line Status Overview"),
      expect.stringContaining("TfL Line Status Overview"),
      expect.stringContaining("From Gamma to Delta"),
    ]);
  });

  it("duplicating above the edited schedule shifts the editing index up", () => {
    click(row(2).getByText("Edit"));

    direct("duplicate", 0);

    expect(rows()).toHaveLength(4);
    expect(confirmButtonRowIndex()).toBe(3);
  });

  it("duplicating the schedule being edited keeps editing the original", () => {
    click(row(1).getByText("Edit"));
    direct("duplicate", 1);
    expect(confirmButtonRowIndex()).toBe(1);
  });
});

describe("edit flow", () => {
  beforeEach(() => {
    loaded(three);
    render(<Schedules />);
    // edit the middle row: index 0 is avoided on purpose (see coverage.md)
    click(row(1).getByText("Edit"));
  });

  it("Confirm Changes updates the time and days of that entry", () => {
    fireEvent.change(rows()[1].querySelector('input[type="time"]')!, {
      target: { value: "10:15" },
    });
    pickDay(row(1), "fri");
    click(row(1).getByText("Confirm Changes"));

    expect(row(1).queryByText("Confirm Changes")).not.toBeInTheDocument();
    expect(row(1).getByText(/tue, fri at 10:15/)).toBeInTheDocument();
    expect(row(0).getByText(/mon at 08:00/)).toBeInTheDocument();
    expect(row(2).getByText(/wed at 10:00/)).toBeInTheDocument();
  });

  it("an invalid time shows the error in the list, not in the form", () => {
    fireEvent.change(screen.getByLabelText("raw edit time"), {
      target: { value: "25:00" },
    });
    click(row(1).getByText("Confirm Changes"));

    expect(listSection().getByText(/valid 24-hour format/)).toBeInTheDocument();
    expect(
      formSection().queryByText(/valid 24-hour format/),
    ).not.toBeInTheDocument();
    // still editing
    expect(row(1).getByText("Confirm Changes")).toBeInTheDocument();
  });

  it("no days selected shows the error in the list, not in the form", () => {
    pickDay(row(1), "tue"); // untick the only day
    click(row(1).getByText("Confirm Changes"));

    expect(
      listSection().getByText("Please select at least one day of the week"),
    ).toBeInTheDocument();
    expect(
      formSection().queryByText("Please select at least one day of the week"),
    ).not.toBeInTheDocument();
  });

  it("Cancel throws away the edit", () => {
    fireEvent.change(rows()[1].querySelector('input[type="time"]')!, {
      target: { value: "11:11" },
    });
    click(row(1).getByText("Cancel"));

    expect(row(1).queryByText("Confirm Changes")).not.toBeInTheDocument();
    expect(row(1).getByText(/tue at 09:00/)).toBeInTheDocument();
  });

  it("disables the other rows' actions while editing", () => {
    for (const i of [0, 2]) {
      for (const name of ["Edit", "Duplicate", "Remove"]) {
        expect(row(i).getByRole("button", { name })).toBeDisabled();
      }
    }
  });
});

describe("save", () => {
  it("enables Save only after a change, and disables it again after saving", async () => {
    loaded(three);
    render(<Schedules />);
    expect(saveButton()).toBeDisabled();

    click(row(0).getByText("Remove"));
    expect(saveButton()).toBeEnabled();

    await act(async () => click(saveButton()));
    expect(saveButton()).toBeDisabled();
  });

  it("POSTs the schedules and shows a success message that clears after 3s", async () => {
    jest.useFakeTimers();
    loaded(three);
    render(<Schedules />);
    click(row(0).getByText("Remove"));

    await act(async () => click(saveButton()));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/schedules");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ schedules: [tube, route] });

    expect(
      screen.getByText(/Schedules saved successfully!/),
    ).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(2999));
    expect(
      screen.getByText(/Schedules saved successfully!/),
    ).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(
      screen.queryByText(/Schedules saved successfully!/),
    ).not.toBeInTheDocument();
  });

  it("cancels an edit in progress first", async () => {
    loaded(three);
    render(<Schedules />);
    click(row(0).getByText("Remove")); // unsaved change so Save is enabled
    click(row(0).getByText("Edit"));
    expect(row(0).getByText("Confirm Changes")).toBeInTheDocument();

    await act(async () => click(saveButton()));

    expect(screen.queryByText("Confirm Changes")).not.toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      schedules: [tube, route],
    });
  });

  it("shows the mutation error and does not crash when saving fails", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    loaded(three);
    render(<Schedules />);
    click(row(0).getByText("Remove"));

    await act(async () => click(saveButton()));

    expect(screen.getByText(/HTTP error! status: 500/)).toBeInTheDocument();
    expect(screen.queryByText(/saved successfully/)).not.toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
    expect(rows()).toHaveLength(2);
  });

  it("disables the list's actions while saving", async () => {
    let finish!: (v: unknown) => void;
    fetchMock.mockReturnValue(new Promise((r) => (finish = r)));
    loaded(three);
    render(<Schedules />);
    click(row(0).getByText("Remove"));

    await act(async () => click(saveButton()));

    expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
    expect(row(0).getByRole("button", { name: "Edit" })).toBeDisabled();
    expect(row(0).getByRole("button", { name: "Remove" })).toBeDisabled();

    await act(async () =>
      finish({ ok: true, json: async () => ({ status: "ok" }) }),
    );
    expect(row(0).getByRole("button", { name: "Edit" })).toBeEnabled();
  });
});
