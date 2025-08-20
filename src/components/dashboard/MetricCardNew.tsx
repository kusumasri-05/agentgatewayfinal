import React, { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Info } from "lucide-react";
import { Tooltip } from "antd";
import { MetricData } from "../../types";

interface MetricCardProps {
  metric: MetricData & {
    icon?: React.ReactNode;
    changeType?: "increase" | "decrease";
    tipTitle?: string;
  };
  colorVariant: {
    bg: string;
    icon: string;
    bar: string;
  };
}

const MetricCardNew: React.FC<MetricCardProps> = ({ metric, colorVariant }) => {
  const { label, value, change, changeType, icon } = metric;
  const isPositive = changeType === "increase";
  const [expanded, setExpanded] = useState(false);

  const isList = typeof value === "string" && value.includes(",");
  const items = isList ? value.split(",").map((item) => item.trim()) : [];

  return (
    <div className="transform hover:scale-105 transition-transform duration-300">
      <div className="relative rounded-xl shadow-lg overflow-hidden bg-white group border border-gray-200 min-w-[250px] h-28">
        <div
          className={`absolute top-0 left-0 w-3/4 h-24 bg-gradient-to-br ${colorVariant.bg} to-transparent`}
          aria-hidden="true"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-accent-50 to-success-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Content */}
        <div className="relative p-4 space-y-1 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm font-medium text-gray-600 max-w-[70%]">
              <Tooltip title={metric.tipTitle}>
                <Info className="w-4 h-3 text-gray-400 hover:text-gray-600 cursor-pointer" />
              </Tooltip>
              <span className="whitespace-nowrap">{label}</span>
            </div>
            {icon && (
              <div className={`h-5 w-5 ${colorVariant.icon}`}>{icon}</div>
            )}
          </div>

          {/* VALUE */}
          <div className="mt-2 flex-1 flex flex-col justify-center">
            {isList ? (
              <>
                <div
                  className={`flex flex-wrap gap-2 ${
                    expanded ? "max-h-16" : "max-h-8"
                  } overflow-y-auto transition-all`}
                >
                  {items.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full shadow-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                {items.length > 4 && (
                  <button
                    className="text-xs text-blue-600 underline mt-1"
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? "Read less" : "Read more"}
                  </button>
                )}
              </>
            ) : (
              <div
                className="text-xl font-bold text-gray-900 whitespace-nowrap"
                style={{ minWidth: 0 }}
                title={String(value)}
              >
                {value}
              </div>
            )}
          </div>

          {/* Change indicator */}
          {change && (
            <div
              className={`flex items-center text-sm font-semibold ${
                isPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="h-4 w-4 mr-1" />
              ) : (
                <ArrowDownRight className="h-4 w-4 mr-1" />
              )}
              {change}%
            </div>
          )}
        </div>

        {/* Bottom hover bar */}
        <div
          className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${colorVariant.bar} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}
        />
      </div>
    </div>
  );
};

export default MetricCardNew;
