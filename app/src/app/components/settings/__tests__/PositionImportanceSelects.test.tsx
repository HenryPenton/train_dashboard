import { fireEvent, render, screen } from "@testing-library/react";
import PositionImportanceSelects from "../PositionImportanceSelects";

const setup = (
  overrides: Partial<Parameters<typeof PositionImportanceSelects>[0]> = {},
) => {
  const props = {
    col2: 2,
    col3: 3,
    importance: 2 as number | undefined,
    totalItems: 4,
    onChangePositions: jest.fn(),
    onChangeImportance: jest.fn(),
    ...overrides,
  };
  render(<PositionImportanceSelects {...props} />);
  return props;
};

const labelsOf = (label: string) =>
  Array.from((screen.getByLabelText(label) as HTMLSelectElement).options).map(
    (o) => o.textContent,
  );

describe("PositionImportanceSelects", () => {
  it("Col 2 change keeps the col 3 value", () => {
    const props = setup();
    fireEvent.change(screen.getByLabelText("Col 2 Position"), {
      target: { value: "1" },
    });
    expect(props.onChangePositions).toHaveBeenCalledWith(1, 3);
  });

  it("Col 3 change keeps the col 2 value", () => {
    const props = setup();
    fireEvent.change(screen.getByLabelText("Col 3 Position"), {
      target: { value: "1" },
    });
    expect(props.onChangePositions).toHaveBeenCalledWith(2, 1);
  });

  it("Importance change calls onChangeImportance", () => {
    const props = setup();
    fireEvent.change(screen.getByLabelText("Importance"), {
      target: { value: "4" },
    });
    expect(props.onChangeImportance).toHaveBeenCalledWith(4);
  });

  it("labels the importance ends Highest and Lowest", () => {
    setup({ totalItems: 4 });
    expect(labelsOf("Importance")).toEqual([
      "1 (Highest)",
      "2",
      "3",
      "4 (Lowest)",
    ]);
  });

  it("has a single '1 (Highest)' option when totalItems is 0", () => {
    setup({ totalItems: 0 });
    expect(labelsOf("Importance")).toEqual(["1 (Highest)"]);
  });

  it("falls back to importance 1 when it is undefined", () => {
    setup({ importance: undefined });
    expect(screen.getByLabelText("Importance")).toHaveValue("1");
  });
});
