import React, { useState, useEffect } from "react";
import AgentLoading from "../components/AgentLoading";
import AgentCard from "../components/AgentCard";
import Button from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { get, post } from "../api/io";
import { Filter, RefreshCw, Search } from "lucide-react";
import { useAgent } from "../context/AgentsContext";
import { useAuthContext } from "../context/useAuthContext";

const AgentsPage: React.FC<any> = () => {
  const navigate = useNavigate();
  const { tenant_id } = useAgent();
  const { user }: any = useAuthContext();
  const [filteredAgents, setFilteredAgents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [agents, setAgents] = useState([]);
  const [statuses, setStatuses] = useState([] as any);
  const [loading, setLoading] = useState(true);
  const [syncLoading, setSyncLoading] = useState(false);
  const [providerFilter, setProviderFilter] = useState("");
  const [providerOptions, setProviderOptions] = useState<string[]>([]);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const agentsRes = await get(
        "agentRegistry",
        `/app-registry/registry/?page_number=${1}&page_size=${50}`
      );
      const res = agentsRes.items;
      setAgents(
        res.filter((agent: any) => agent.app_status.toLowerCase() != "pending") ||
          []
      );
      setFilteredAgents(
        res.filter((agent: any) => agent.app_status.toLowerCase() != "pending") ||
          []
      );
      setStatuses([
        ...new Set(
          res
            .filter((agent: any) => agent.app_status.toLowerCase() != "pending")
            .map((agent: any) => agent.app_status)
        ),
      ]);
      // Set provider filter options
      setProviderOptions(
        Array.from(
          new Set(
            res
              .map((agent: any) => agent.provider_type)
              .filter(
                (provider: string) => typeof provider === "string" && !!provider
              )
          )
        ) as string[]
      );
    } catch (error) {
      console.error("Error fetching Models:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = [...agents];

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (agent: any) =>
          agent.name.toLowerCase().includes(term) ||
          agent.description.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (statusFilter) {
      result = result.filter((agent: any) => agent.app_status === statusFilter);
    }

    // Apply provider filter
    if (providerFilter) {
      result = result.filter(
        (agent: any) => agent.provider_type === providerFilter
      );
    }

    setFilteredAgents(result);
  }, [searchTerm, statusFilter, providerFilter]);

  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchAgents();
    setSearchTerm("");
    setStatusFilter("");
    setProviderFilter("");
  };

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      const res = await post("agentRegistry", "/v2/api/gcp/v1/sync-agents", {
        tenant_id: tenant_id,
        created_by: user?.user?.id,
      });
      handleRefresh();
    } catch (error) {}
    setSyncLoading(false);
  };

  const onNavigateToAgent = (agentId: string, agent: any) => {
    localStorage.setItem(
      "isGCPAgent",
      agent?.provider_type?.toLowerCase() == "gcp" ? "true" : "false"
    );
    navigate(`/agents/${agentId}`, { state: agent });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 mt-2">
        <div>
          <div className="relative">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Agents
              </span>
            </h1>
            <div className="absolute left-0 -bottom-1 h-1 w-16 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
          </div>
          <p className="text-gray-500 mt-3">
            Manage and monitor your AI agents
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 mb-2">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input py-1.5 text-sm max-w-[80px] min-w-28"
              id="status-select"
              name="status"
            >
              <option value="">All</option>
              {statuses.map((status: string) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            {/* Provider Filter */}
            <select
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              className="input py-1.5 text-sm max-w-[200px] min-w-28"
              id="provider-select"
              name="provider"
            >
              <option value="">All Providers</option>
              {providerOptions.map((provider: string) => (
                <option key={provider} value={provider}>
                  {provider.charAt(0).toUpperCase() + provider.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search agents..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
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
          <button
            className="btn-secondary text-sm flex items-center"
            onClick={handleSync}
            disabled={syncLoading}
          >
            <RefreshCw size={16} className="mr-2" />
            {syncLoading ? "Syncing..." : "Sync"}
          </button>
        </div>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <AgentLoading />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent?.app_id}
              agent={agent}
              onClick={onNavigateToAgent}
            />
          ))}
          {filteredAgents.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
              <p className="mb-2">No agents found matching your filters</p>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AgentsPage;
