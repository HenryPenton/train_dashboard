import Select from "../common/Select";

const COL_2_OPTIONS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
];

const COL_3_OPTIONS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
];

// Importance options 1..totalItems (minimum of 1), with the ends labelled
function importanceOptions(totalItems: number) {
  const maxItems = Math.max(totalItems || 1, 1);
  return Array.from({ length: maxItems }, (_, i) => {
    const value = (i + 1).toString();
    const label =
      i === 0
        ? `${i + 1} (Highest)`
        : i === maxItems - 1
          ? `${i + 1} (Lowest)`
          : `${i + 1}`;
    return { value, label };
  });
}

interface PositionImportanceSelectsProps {
  col2: number;
  col3: number;
  importance: number | undefined;
  totalItems: number;
  onChangePositions: (col2: number, col3: number) => void;
  onChangeImportance: (importance: number) => void;
}

export default function PositionImportanceSelects({
  col2,
  col3,
  importance,
  totalItems,
  onChangePositions,
  onChangeImportance,
}: PositionImportanceSelectsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <Select
          label="Col 2 Position"
          value={col2.toString()}
          onChange={(e) =>
            onChangePositions(parseInt(e.target.value) || 1, col3)
          }
          options={COL_2_OPTIONS}
        />
      </div>
      <div className="flex-1">
        <Select
          label="Col 3 Position"
          value={col3.toString()}
          onChange={(e) =>
            onChangePositions(col2, parseInt(e.target.value) || 1)
          }
          options={COL_3_OPTIONS}
        />
      </div>
      <div className="flex-1">
        <Select
          label="Importance"
          value={importance?.toString() || "1"}
          onChange={(e) => onChangeImportance(parseInt(e.target.value) || 1)}
          options={importanceOptions(totalItems)}
        />
      </div>
    </div>
  );
}
