import React, { useState } from "react";
import { AlertTriangle, Clock, DollarSign, Filter, Check } from "lucide-react";
import { mockAlerts } from "../data/mockData";
import { Alert } from "../types";
import { format, formatDistanceToNow } from "date-fns";

const Alerts: React.FC = () => {
  const [filterStatus, setFilterStatus] = useState<"all" | "unread">("all");
  const [filterType, setFilterType] = useState<"all" | Alert["type"]>("all");

  const filteredAlerts = mockAlerts.filter((alert) => {
    const matchesStatus =
      filterStatus === "all" || (filterStatus === "unread" && !alert.isRead);
    const matchesType = filterType === "all" || alert.type === filterType;
    return matchesStatus && matchesType;
  });

  const getAlertIcon = (type: Alert["type"], severity: Alert["severity"]) => {
    const colorClass =
      severity === "critical"
        ? "text-error-500"
        : severity === "warning"
        ? "text-warning-500"
        : "text-primary-500";

    switch (type) {
      case "latency":
        return <Clock className={`h-5 w-5 ${colorClass}`} />;
      case "error":
        return <AlertTriangle className={`h-5 w-5 ${colorClass}`} />;
      case "cost":
        return <DollarSign className={`h-5 w-5 ${colorClass}`} />;
      default:
        return <AlertTriangle className={`h-5 w-5 ${colorClass}`} />;
    }
  };

  const getSeverityBadge = (severity: Alert["severity"]) => {
    switch (severity) {
      case "critical":
        return <span className="badge badge-error">Critical</span>;
      case "warning":
        return <span className="badge badge-warning">Warning</span>;
      case "info":
        return <span className="badge badge-info">Info</span>;
      default:
        return null;
    }
  };

  const formatAlertTime = (timestamp: string) => {
    return format(new Date(timestamp), "MMM dd, HH:mm");
  };

  const handleMarkAllRead = () => {
    // In a real app, this would update the server
    alert("In a real app, this would mark all alerts as read");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-gray-900">Alerts</h1>
        <p className="text-gray-500 mt-1">Review and manage system alerts</p>
      </div>

      {/* Filters and actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-gray-400" />
            <div className="flex space-x-1">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                  filterStatus === "all"
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus("unread")}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                  filterStatus === "unread"
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Unread
              </button>
            </div>
          </div>

          <div className="h-6 border-l border-gray-300"></div>

          <div className="flex space-x-1">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                filterType === "all"
                  ? "bg-primary-100 text-primary-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setFilterType("error")}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                filterType === "error"
                  ? "bg-error-100 text-error-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Errors
            </button>
            <button
              onClick={() => setFilterType("latency")}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                filterType === "latency"
                  ? "bg-warning-100 text-warning-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Latency
            </button>
            <button
              onClick={() => setFilterType("cost")}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                filterType === "cost"
                  ? "bg-accent-100 text-accent-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Cost
            </button>
          </div>
        </div>

        <button
          className="btn-secondary text-sm flex items-center"
          onClick={handleMarkAllRead}
        >
          <Check size={16} className="mr-2" />
          Mark All Read
        </button>
      </div>

      {/* Alerts list */}
      <div className="card">
        <div className="space-y-4">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start p-4 rounded-md ${
                  alert.isRead ? "bg-white" : "bg-primary-50"
                } ${
                  !alert.isRead
                    ? "border-l-4 border-l-primary-500"
                    : "border border-gray-200"
                }`}
              >
                <div className="flex-shrink-0 mr-3">
                  {getAlertIcon(alert.type, alert.severity)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        {alert.message}
                      </h3>
                      {getSeverityBadge(alert.severity)}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatAlertTime(alert.timestamp)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center">
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(alert.timestamp), {
                        addSuffix: true,
                      })}
                    </p>
                    {alert.sessionId && (
                      <>
                        <span className="mx-1 text-gray-300">•</span>
                        <a
                          href={`/sessions/${alert.sessionId}`}
                          className="text-xs text-primary-600 hover:text-primary-700"
                        >
                          View session
                        </a>
                      </>
                    )}
                  </div>
                </div>
                {!alert.isRead && (
                  <div className="flex-shrink-0 ml-2">
                    <span className="h-2 w-2 rounded-full bg-primary-500"></span>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                No alerts found
              </h3>
              <p className="text-gray-500">
                No alerts match your current filter criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
