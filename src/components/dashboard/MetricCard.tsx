import React from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { MetricData } from "../../types";

interface MetricCardProps {
  metric: MetricData;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric }) => {
  const { label, value, change, changeType } = metric;

  return (
    <div className="card animate-fade-in">
      <div className="flex flex-col space-y-2">
        <h3 className="text-gray-500 text-sm font-medium">{label}</h3>
        <div className="flex items-end justify-between">
          <p className="text-2xl font-bold text-gray-900">{value}</p>

          {change && changeType && (
            <div
              className={`flex items-center text-sm font-medium ${
                changeType === "increase"
                  ? label.includes("Error")
                    ? "text-error-500"
                    : "text-success-500"
                  : label.includes("Error")
                  ? "text-success-500"
                  : "text-error-500"
              }`}
            >
              {changeType === "increase" ? (
                <ArrowUp className="mr-1 h-4 w-4" />
              ) : (
                <ArrowDown className="mr-1 h-4 w-4" />
              )}
              {change}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
