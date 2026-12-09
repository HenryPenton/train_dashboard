import { fireEvent, render, screen, within } from "@testing-library/react";
import ItemList from "../ItemList";

type Item = { name: string; c2: number; c3: number; imp?: number };

const items: Item[] = [
  { name: "first", c2: 1, c3: 1, imp: 1 },
  { name: "second", c2: 2, c3: 3, imp: 2 },
];

const setup = (
  overrides: Partial<Parameters<typeof ItemList<Item>>[0]> = {},
) => {
  const props = {
    items,
    renderItemContent: (item: Item) => <span>{item.name}</span>,
    onUpdateColumnPositions: jest.fn(),
    onUpdateImportance: jest.fn(),
    onRemoveItem: jest.fn(),
    getColumnPositions: (item: Item) => ({
      col_2_position: item.c2,
      col_3_position: item.c3,
    }),
    getImportance: (item: Item) => item.imp,
    totalItems: 2,
    ...overrides,
  };
  const view = render(<ItemList<Item> {...props} />);
  return { props, ...view };
};

const rowOf = (name: string) =>
  screen.getByText(name).closest("div.p-3") as HTMLElement;

describe("ItemList", () => {
  it("renders nothing when items is empty", () => {
    const { container } = setup({ items: [] });
    expect(container).toBeEmptyDOMElement();
  });

  it("renders renderItemContent for each item", () => {
    setup();
    expect(screen.getByText("first")).toBeInTheDocument();
    expect(screen.getByText("second")).toBeInTheDocument();
  });

  it("Remove calls onRemoveItem with the row index", () => {
    const { props } = setup();
    fireEvent.click(
      within(rowOf("second")).getByRole("button", { name: "Remove" }),
    );
    expect(props.onRemoveItem).toHaveBeenCalledWith(1);
  });

  it("position and importance changes call back with the row index", () => {
    const { props } = setup();
    // Select ids are derived from the label, so they repeat across rows and
    // getByLabelText would find the first row's select. Use the row's own.
    const [col2, , importance] = within(rowOf("second")).getAllByRole(
      "combobox",
    );

    fireEvent.change(col2, { target: { value: "1" } });
    expect(props.onUpdateColumnPositions).toHaveBeenCalledWith(1, 1, 3);

    fireEvent.change(importance, {
      target: { value: "1" },
    });
    expect(props.onUpdateImportance).toHaveBeenCalledWith(1, 1);
  });
});
