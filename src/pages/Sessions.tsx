import React, { useState } from "react";
import { Filter, DownloadCloud } from "lucide-react";
import SessionsTable from "../components/dashboard/SessionsTable";
import { mockSessions } from "../data/mockData";
import { Session } from "../types";

const Sessions: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Filter sessions based on status and search query
  const filteredSessions = mockSessions.filter((session) => {
    const matchesStatus =
      statusFilter === "all" || session.status === statusFilter;
    const matchesSearch = session.id
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const sessionCountByStatus = {
    all: mockSessions.length,
    completed: mockSessions.filter((s) => s.status === "completed").length,
    failed: mockSessions.filter((s) => s.status === "failed").length,
    "in-progress": mockSessions.filter((s) => s.status === "in-progress")
      .length,
  };

  return (
    <div className="space-y-6">
      <div className="mt-2">
        <div className="relative">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
              Sessions
            </span>
          </h1>
          <div className="absolute left-0  -bottom-1 h-1 w-20 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
        </div>
        <p className="text-gray-500 mt-1">
          View and analyze all agent sessions
        </p>
      </div>

      {/* Filters and actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-2">
          <Filter size={18} className="text-gray-400" />
          <div className="flex space-x-1">
            {Object.entries(sessionCountByStatus).map(([status, count]) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-150 ${
                  statusFilter === status
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input py-1.5 text-sm w-full sm:w-auto"
          />

          <button className="btn-secondary flex items-center text-sm">
            <DownloadCloud size={16} className="mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Sessions table */}
      <SessionsTable sessions={filteredSessions} />
    </div>
  );
};

export default Sessions;
