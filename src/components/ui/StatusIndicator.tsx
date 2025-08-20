import React from "react";
import clsx from "clsx";

type Status = "online" | "offline" | "busy" | "error";
interface StatusIndicatorProps {
  status: Status | "active" | "completed" | "failed" | "pending";
  className?: string;
  withText?: boolean;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  className = "",
  withText = true,
}) => {
  const getStatusConfig = () => {
    switch (status?.toLowerCase()) {
      case "online":
      case "active":
      case "completed":
        return {
          dot: "bg-green-500",
          bg: "bg-green-100 dark:bg-green-800/20",
          text: "Active",
          textColor: "text-green-700 dark:text-green-300",
        };
      case "busy":
      case "pending":
        return {
          dot: "bg-yellow-400",
          bg: "bg-yellow-50 dark:bg-yellow-800/10",
          text: status === "busy" ? "Busy" : "Pending",
          textColor: "text-yellow-700 dark:text-yellow-300",
        };
      case "offline":
        return {
          dot: "bg-gray-400",
          bg: "bg-gray-100 dark:bg-gray-700/30",
          text: "Offline",
          textColor: "text-gray-700 dark:text-gray-300",
        };
      case "failed":
      case "error":
        return {
          dot: "bg-rose-500",
          bg: "bg-rose-100 dark:bg-rose-800/20",
          text: status === "failed" ? "Failed" : "Error",
          textColor: "text-rose-700 dark:text-rose-300",
        };
      default:
        return {
          dot: "bg-gray-400",
          bg: "bg-gray-100 dark:bg-gray-700/30",
          text: "Unknown",
          textColor: "text-gray-700 dark:text-gray-300",
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className={clsx(
        "inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium",
        config.bg,
        config.textColor,
        className
      )}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${config.dot}`}></span>
      {withText && <span>{config.text}</span>}
    </div>
  );
};

export default StatusIndicator;
