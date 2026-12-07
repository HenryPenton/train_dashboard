import Button from "../common/Button";
import PositionImportanceSelects from "./PositionImportanceSelects";

interface ItemListProps<T> {
  items: T[];
  renderItemContent: (item: T, index: number) => React.ReactNode;
  onUpdateColumnPositions: (index: number, col2: number, col3: number) => void;
  onUpdateImportance: (index: number, importance: number) => void;
  onRemoveItem: (index: number) => void;
  getColumnPositions: (item: T) => {
    col_2_position: number;
    col_3_position: number;
  };
  getImportance: (item: T) => number | undefined;
  totalItems: number;
}

export default function ItemList<T>({
  items,
  renderItemContent,
  onUpdateColumnPositions,
  onUpdateImportance,
  onRemoveItem,
  getColumnPositions,
  getImportance,
  totalItems,
}: ItemListProps<T>) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const positions = getColumnPositions(item);
        return (
          <div key={index} className="p-3 bg-surface-2 rounded space-y-3">
            {/* Title and Remove Button */}
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                {renderItemContent(item, index)}
              </div>
              <Button variant="danger" onClick={() => onRemoveItem(index)}>
                Remove
              </Button>
            </div>

            {/* Dropdowns */}
            <PositionImportanceSelects
              col2={positions.col_2_position}
              col3={positions.col_3_position}
              importance={getImportance(item)}
              totalItems={totalItems}
              onChangePositions={(col2, col3) =>
                onUpdateColumnPositions(index, col2, col3)
              }
              onChangeImportance={(importance) =>
                onUpdateImportance(index, importance)
              }
            />
          </div>
        );
      })}
    </div>
  );
}
