import { useRef } from "react";
import { DateRangePicker } from "rsuite";

export const DateRangeWithInlineDropdown = ({
  dateRange,
  setDateRange,
}: any) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={wrapperRef} className="relative">
      <DateRangePicker
        value={dateRange}
        onChange={(val) => setDateRange(val as [Date, Date])}
        placement="autoVerticalEnd"
        container={() => wrapperRef.current!}
        cleanable={false}
        // caretAs={CalendarDays}
      />
    </div>
  );
};
