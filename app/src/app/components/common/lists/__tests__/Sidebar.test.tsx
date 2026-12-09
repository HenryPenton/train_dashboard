import { fireEvent, render, screen } from "@testing-library/react";
import Sidebar from "../Sidebar";

type Row = { id: string };

const setup = () => {
  const props = {
    items: [{ id: "a" }, { id: "b" }] as Row[],
    title: "🚉 TfL Stations",
    searchTerm: "",
    setSearchTerm: jest.fn(),
    selectedId: "b",
    setSelectedId: jest.fn(),
    renderItem: jest.fn((item: Row) => <li key={item.id}>{item.id}</li>),
  };
  render(<Sidebar<Row> {...props} />);
  return props;
};

describe("Sidebar", () => {
  it("shows the title and a lowercase search placeholder", () => {
    setup();
    expect(screen.getByText("🚉 TfL Stations")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search 🚉 tfl stations..."),
    ).toBeInTheDocument();
  });

  it("typing calls setSearchTerm", () => {
    const props = setup();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "x" } });
    expect(props.setSearchTerm).toHaveBeenCalledWith("x");
  });

  it("calls renderItem for each item with selectedId and setSelectedId", () => {
    const props = setup();
    expect(props.renderItem).toHaveBeenCalledTimes(2);
    expect(props.renderItem).toHaveBeenCalledWith(
      { id: "a" },
      "b",
      props.setSelectedId,
    );
    expect(props.renderItem).toHaveBeenCalledWith(
      { id: "b" },
      "b",
      props.setSelectedId,
    );
  });
});
