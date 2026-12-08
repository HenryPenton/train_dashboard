import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ScheduleItem, { Schedule } from "./ScheduleItem";

const railSchedule: Schedule = {
  type: "rail_departure",
  day_of_week: "mon,tue",
  time: "09:15",
  from_station_code: "PAD",
  to_station_code: "RDG",
  from_station_name: "London Paddington",
  to_station_name: "Reading",
};

function renderViewMode(schedule: Schedule) {
  const mock = jest.fn();
  render(
    <ScheduleItem
      schedule={schedule}
      isEditing={false}
      onEdit={mock}
      onSaveEdit={mock}
      onCancelEdit={mock}
      onRemove={mock}
      onTimeChange={mock}
      onDaysChange={mock}
    />,
  );
}

describe("ScheduleItem", () => {
  test("a best_route schedule shows the star icon and its endpoints", () => {
    renderViewMode({
      type: "best_route",
      day_of_week: "fri",
      time: "17:30",
      from_code: "940GZZLUKSX",
      to_code: "940GZZLUWLO",
      from_name: "King's Cross",
      to_name: "Waterloo",
    });

    expect(screen.getByText("⭐")).toBeInTheDocument();
    expect(
      screen.getByText("From King's Cross to Waterloo"),
    ).toBeInTheDocument();
  });

  test("a tube_line_status schedule shows the tube icon and overview text", () => {
    renderViewMode({
      type: "tube_line_status",
      day_of_week: "wed",
      time: "12:00",
    });

    expect(screen.getByText("🚇")).toBeInTheDocument();
    expect(screen.getByText("TfL Line Status Overview")).toBeInTheDocument();
  });

  test("view mode shows days and time and buttons", () => {
    const mock = jest.fn();
    render(
      <ScheduleItem
        schedule={railSchedule}
        isEditing={false}
        onEdit={mock}
        onSaveEdit={mock}
        onCancelEdit={mock}
        onRemove={mock}
        onTimeChange={mock}
        onDaysChange={mock}
      />,
    );

    expect(screen.getByText(/MON, TUE|mon, tue/i)).toBeInTheDocument();
    expect(screen.getByText(/09:15/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Edit/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Remove/i })).toBeInTheDocument();
  });

  test("editing mode shows editable time and day selector and calls save", () => {
    const onEdit = jest.fn();
    const onSaveEdit = jest.fn();
    const onCancelEdit = jest.fn();
    const onTimeChange = jest.fn();
    const onDaysChange = jest.fn();

    render(
      <ScheduleItem
        schedule={railSchedule}
        isEditing={true}
        editingSchedule={railSchedule}
        onEdit={onEdit}
        onSaveEdit={onSaveEdit}
        onCancelEdit={onCancelEdit}
        onRemove={jest.fn()}
        onTimeChange={onTimeChange}
        onDaysChange={onDaysChange}
      />,
    );

    const timeInput = screen.getByDisplayValue("09:15");
    expect(timeInput).toBeInTheDocument();
    fireEvent.change(timeInput, { target: { value: "10:45" } });
    expect(onTimeChange).toHaveBeenCalledWith("10:45");

    const confirmButton = screen.getByRole("button", {
      name: /Confirm Changes/i,
    });
    fireEvent.click(confirmButton);
    expect(onSaveEdit).toHaveBeenCalled();
  });
});
