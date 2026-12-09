import { fireEvent, render, screen } from "@testing-library/react";
import TfLStationSidebarListItem from "../TfLStationSidebarListItem";

const item = { commonName: "Victoria", naptanID: "940GZZLUVIC" };

describe("TfLStationSidebarListItem", () => {
  it("gives the selected item the selected classes", () => {
    render(
      <ul>
        <TfLStationSidebarListItem
          item={item}
          matchingId="940GZZLUVIC"
          onClick={jest.fn()}
        />
      </ul>,
    );
    expect(screen.getByRole("listitem")).toHaveClass(
      "bg-blue-600",
      "text-white",
    );
  });

  it("does not give an unselected item the selected classes", () => {
    render(
      <ul>
        <TfLStationSidebarListItem
          item={item}
          matchingId="other"
          onClick={jest.fn()}
        />
      </ul>,
    );
    expect(screen.getByRole("listitem")).not.toHaveClass("bg-blue-600");
  });

  it("clicking calls onClick with the NaPTAN ID", () => {
    const onClick = jest.fn();
    render(
      <ul>
        <TfLStationSidebarListItem
          item={item}
          matchingId={null}
          onClick={onClick}
        />
      </ul>,
    );
    fireEvent.click(screen.getByRole("listitem"));
    expect(onClick).toHaveBeenCalledWith("940GZZLUVIC");
  });
});
