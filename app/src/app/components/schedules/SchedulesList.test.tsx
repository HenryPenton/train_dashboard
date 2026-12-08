import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SchedulesList from "./SchedulesList";

const sample = {
  schedules: [
    {
      type: "tube_line_status" as const,
      day_of_week: "wed",
      time: "12:00",
    },
  ],
};

describe("SchedulesList", () => {
  test("shows empty state when no schedules", () => {
    render(
      <SchedulesList
        schedules={{ schedules: [] }}
        editingScheduleIndex={null}
        editingSchedule={null}
        validationError={null}
        onEditSchedule={jest.fn()}
        onSaveEdit={jest.fn()}
        onCancelEdit={jest.fn()}
        onRemoveSchedule={jest.fn()}
        onTimeChange={jest.fn()}
        onDaysChange={jest.fn()}
      />,
    );

    expect(screen.getByText(/No schedules configured/i)).toBeInTheDocument();
  });

  test("renders list of schedules", () => {
    render(
      <SchedulesList
        schedules={sample}
        editingScheduleIndex={null}
        editingSchedule={null}
        validationError={null}
        onEditSchedule={jest.fn()}
        onSaveEdit={jest.fn()}
        onCancelEdit={jest.fn()}
        onRemoveSchedule={jest.fn()}
        onTimeChange={jest.fn()}
        onDaysChange={jest.fn()}
      />,
    );

    expect(
      screen.getByText(/TfL Line Status Overview|TUBE_LINE_STATUS/i),
    ).toBeInTheDocument();
  });

  const twoSchedules = {
    schedules: [
      sample.schedules[0],
      { type: "tube_line_status" as const, day_of_week: "thu", time: "08:00" },
    ],
  };

  test("row buttons call their handlers with that row's index", () => {
    const onEditSchedule = jest.fn();
    const onDuplicateSchedule = jest.fn();
    const onRemoveSchedule = jest.fn();
    render(
      <SchedulesList
        schedules={twoSchedules}
        editingScheduleIndex={null}
        editingSchedule={null}
        validationError={null}
        onEditSchedule={onEditSchedule}
        onSaveEdit={jest.fn()}
        onCancelEdit={jest.fn()}
        onRemoveSchedule={onRemoveSchedule}
        onDuplicateSchedule={onDuplicateSchedule}
        onTimeChange={jest.fn()}
        onDaysChange={jest.fn()}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[1]);
    fireEvent.click(screen.getAllByRole("button", { name: "Duplicate" })[1]);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[1]);

    expect(onEditSchedule).toHaveBeenCalledWith(1);
    expect(onDuplicateSchedule).toHaveBeenCalledWith(1);
    expect(onRemoveSchedule).toHaveBeenCalledWith(1);
  });

  test("shows the validation error only while a row is being edited", () => {
    const props = {
      schedules: twoSchedules,
      editingSchedule: null,
      validationError: "Please select at least one day of the week",
      onEditSchedule: jest.fn(),
      onSaveEdit: jest.fn(),
      onCancelEdit: jest.fn(),
      onRemoveSchedule: jest.fn(),
      onTimeChange: jest.fn(),
      onDaysChange: jest.fn(),
    };
    const { rerender } = render(
      <SchedulesList {...props} editingScheduleIndex={null} />,
    );
    expect(screen.queryByText(/Validation Error/)).not.toBeInTheDocument();

    rerender(
      <SchedulesList
        {...props}
        editingScheduleIndex={0}
        editingSchedule={twoSchedules.schedules[0]}
      />,
    );
    expect(screen.getByText(/Validation Error/)).toBeInTheDocument();
    expect(
      screen.getByText("Please select at least one day of the week"),
    ).toBeInTheDocument();
  });

  test("Duplicate does nothing when onDuplicateSchedule is not given", () => {
    render(
      <SchedulesList
        schedules={twoSchedules}
        editingScheduleIndex={null}
        editingSchedule={null}
        validationError={null}
        onEditSchedule={jest.fn()}
        onSaveEdit={jest.fn()}
        onCancelEdit={jest.fn()}
        onRemoveSchedule={jest.fn()}
        onTimeChange={jest.fn()}
        onDaysChange={jest.fn()}
      />,
    );

    expect(() =>
      fireEvent.click(screen.getAllByRole("button", { name: "Duplicate" })[0]),
    ).not.toThrow();
  });
});
