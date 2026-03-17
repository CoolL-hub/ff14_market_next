import { useRef, useEffect, useState, JSX, ReactNode } from "react";

const OVERSCAN = 3;

interface Props<T> {
    items: T[],
    renderItem: (item: T, index: number, isActive: boolean) => ReactNode,
    onSelect: (item: T, index: number) => void,
    activeIndex?: number,
    itemHeight?: number,
    visibleCount?: number,
    getKey: (item: T, index: number) => string|number
}
/**
 * VirtualList — reusable virtualized list
 *
 * Props:
 *   items        — array of any data
 *   renderItem   — (item, index, isActive) => ReactNode  — you own the row markup
 *   onSelect     — (item, index) => void
 *   activeIndex  — keyboard-controlled active row (-1 = none)
 *   itemHeight   — height of each row in px (default: 44)
 *   visibleCount — how many rows to show before scrolling (default: 8)
 *   getKey       — (item, index) => string|number  (default: item.id ?? index)
 */
export default function VirtualList<T>({
  items,
  renderItem,
  onSelect,
  activeIndex = -1,
  itemHeight = 54,
  visibleCount = 8,
  getKey = (item: T, i: number) => i,
}: Props<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const containerHeight = itemHeight * visibleCount;
  const totalHeight = items.length * itemHeight;

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - OVERSCAN);
  const endIndex = Math.min(items.length - 1, startIndex + visibleCount + OVERSCAN * 2);

  const visibleItems = items.slice(startIndex, endIndex + 1);

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex < 0 || !containerRef.current) return;
    const itemTop = activeIndex * itemHeight;
    const itemBottom = itemTop + itemHeight;
    const { scrollTop, clientHeight } = containerRef.current;
    if (itemTop < scrollTop) {
      containerRef.current.scrollTop = itemTop;
    } else if (itemBottom > scrollTop + clientHeight) {
      containerRef.current.scrollTop = itemBottom - clientHeight;
    }
  }, [activeIndex, itemHeight]);

  return (
    <div
      ref={containerRef}
      onScroll={e => setScrollTop(e.currentTarget.scrollTop)}
      style={{ height: containerHeight, overflowY: "auto" }}
      className="relative"
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        {visibleItems.map((item: T, i: number) => {
          const actualIndex = startIndex + i;
          const isActive = actualIndex === activeIndex;
          return (
            <div
              key={getKey(item, actualIndex)}
              onClick={() => onSelect(item, actualIndex)}
              style={{
                position: "absolute",
                top: actualIndex * itemHeight,
                left: 0,
                right: 0,
                height: itemHeight,
              }}
            >
              {renderItem(item, actualIndex, isActive)}
            </div>
          );
        })}
      </div>
    </div>
  );
}