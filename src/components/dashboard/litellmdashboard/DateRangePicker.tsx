import { useState } from "react";
import { DateRangePicker, DateRangePickerValue } from "@tremor/react";
import { addDays, startOfMonth, startOfYear } from "date-fns";

interface DateRangePickerProps {
  dateValue: DateRangePickerValue;
  setDateValue: (value: DateRangePickerValue) => void;
  from: string;
}

const presets: any = {
  Today: {
    from: new Date(),
    to: new Date(),
  },
  "Last 7 days": {
    from: addDays(new Date(), -6),
    to: new Date(),
  },
  "Last 30 days": {
    from: addDays(new Date(), -29),
    to: new Date(),
  },
  Custom: null,
};

const DatePicker = ({
  dateValue,
  setDateValue,
  from,
}: DateRangePickerProps) => {
  const [activePreset, setActivePreset] = useState<string>("Last 7 days");

  const handlePresetClick = (preset: string) => {
    setActivePreset(preset);
    if (presets[preset]) {
      setDateValue(presets[preset] as DateRangePickerValue);
    }
  };

  return (
    <div
      className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm rounded-xl"
      style={from === "dashboard" ? { marginTop: "-10px" } : {}}
    >
      <div className="mx-auto sm:px-6 py-3 flex flex-col md:flex-row items-start md:items-center gap-2">
        {/* Title */}
        <div className="flex-shrink-0">
          <h1 className="text-lg font-semibold text-gray-900">
            {from === "agent" ? "Agent " : ""} Usage Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Select your preferred time range
          </p>
        </div>

        {/* Date Presets & Picker aligned right */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 ml-auto">
          {/* Presets */}
          <div className="flex flex-wrap gap-2 justify-end">
            {Object.keys(presets).map((preset) => (
              <button
                key={preset}
                onClick={() => handlePresetClick(preset)}
                className={`text-sm px-3 py-1.5 rounded-full border transition whitespace-nowrap ${
                  activePreset === preset
                    ? "bg-blue-600 text-white border-blue-600 shadow"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Custom date picker */}
          {activePreset === "Custom" && (
            <div className="min-w-[250px]">
              <DateRangePicker
                enableSelect={false}
                value={dateValue}
                onValueChange={(value) => {
                  setDateValue(value);
                  setActivePreset("Custom");
                }}
                className="transition-opacity duration-300 ease-in-out opacity-100"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatePicker;
