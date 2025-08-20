import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LLMLog } from "../types";
import { useLLMLogs } from "../context/LLMLogsContext";

const LLMLogs: React.FC = () => {
  const navigate = useNavigate();
  const {
    llmLogs,
    loading,
    fetchLogs,
    totalCount,
    currentPage,
    pageSize,
    setCurrentPage,
    setPageSize,
  } = useLLMLogs();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModel, setSelectedModel] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const uniqueModels = Array.from(
    new Set(llmLogs.map((log: any) => log.model))
  );

  const formatCost = (cost: number | null) =>
    cost === null ? "-" : `$${(cost * 1000).toFixed(2)}`;

  const formatTime = (timestamp: string) =>
    format(new Date(timestamp), "MMM dd, HH:mm:ss");

  const handleRowClick = (log: LLMLog) => {
    navigate(`/ll-mlogs/${log.request_id}`, { state: { log } });
  };

  const applyFilters = (page = currentPage, size = pageSize) => {
    fetchLogs(page, size, selectedModel, selectedStatus);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    applyFilters(newPage, pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    applyFilters(1, newSize);
  };

  const handleRefresh = () => {
    applyFilters(currentPage, pageSize);
  };

  useEffect(() => {
    applyFilters(1, pageSize);
    setCurrentPage(1);
  }, [selectedModel, selectedStatus]);

  return (
    <div className="space-y-6">
      <div className="mt-2">
        <div className="relative">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
              LLM Request Logs
            </span>
          </h1>
          <div className="absolute left-0  -bottom-1 h-1 w-40 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
        </div>
        {/* <h1 className="font-bold text-gray-900 text-2xl">LLM Request Logs</h1> */}
        <p className="text-gray-500 mt-2">
          Monitor and analyze LLM API requests
        </p>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="input py-1.5 text-sm min-w-[180px]"
            >
              <option value="all">All Models</option>
              {uniqueModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="input py-1.5 text-sm max-w-[80px] min-w-28"
            id="status-select"
            name="status"
          >
            <option value="all">All Status</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="input py-1.5 text-sm min-w-[130px]"
            id="page-size-select"
            name="pageSize"
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>{" "}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by Request ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 py-1.5 text-sm w-full md:w-64"
            />
          </div>
          <button
            className="btn-secondary text-sm flex items-center"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} className="mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  Session ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Request ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workspace
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  Agent
                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Provider
                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tokens
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cost
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {llmLogs.map((log: any) => (
                <tr
                  key={log.request_id}
                  className="hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                  onClick={() => handleRowClick(log)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatTime(log.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        (log.status ?? "success") === "success"
                          ? "bg-success-50 text-success-600"
                          : "bg-error-50 text-error-600"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="bg-cyan-200 text-cyan-600 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {/* {log.session_id
                        ? log.session_id.length > 15
                          ? `${log.session_id.slice(0, 15)}...`
                          : log.session_id
                        : "-"} */}
                      {log.log_metadata.session_id
                        ? log.log_metadata.session_id.length > 15
                          ? `${log.log_metadata.session_id.slice(0, 15)}...`
                          : log.log_metadata.session_id
                        : "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {log.request_id.length > 12
                      ? `${log.request_id.slice(0, 12)}...`
                      : log.request_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {/* {log.app_id
                      ? log.app_id.length > 12
                        ? `W-${log.app_id.slice(0, 12)}...`
                        : `W-${log.app_id}`
                      : "Workspace"} */}
                    {log.log_metadata.app_id
                      ? log.log_metadata.app_id.length > 15
                        ? `W-${log.log_metadata.app_id.slice(0, 15)}...`
                        : `W-${log.log_metadata.app_id}`
                      : "Workspace"}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {/* {log.app_id ?? "agent"} */}
                    {log.log_metadata.agent_name ?? "agent"}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.model.length > 12
                      ? `${log.model.slice(0, 12)}...`
                      : log.model}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.provider}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.total_tokens}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCost(log.cost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center">
            <p className="text-sm text-gray-700">
              Showing{" "}
              <span className="font-medium">
                {(currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(currentPage * pageSize, totalCount)}
              </span>{" "}
              of <span className="font-medium">{totalCount}</span> results
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || loading}
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm text-gray-700">
              Page {currentPage} of {Math.ceil(totalCount / pageSize)}
            </span>
            <button
              onClick={() =>
                handlePageChange(
                  Math.min(Math.ceil(totalCount / pageSize), currentPage + 1)
                )
              }
              disabled={
                currentPage === Math.ceil(totalCount / pageSize) || loading
              }
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LLMLogs;
