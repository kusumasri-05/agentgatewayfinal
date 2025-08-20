import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import { format, set } from "date-fns";
import { getTenantFromDomain } from "../main";
import axios from "axios";
import { mockAgents } from "../data/mockData";

const Agents: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [agents, setAgents] = useState<any[]>([]);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      // Fetch all apps to get app_id
      const appsRes = await axios.get("https://api.dev.gcp.covasant.io/apps/?tenant_id=115bc9db-4017-4f69-9816-6ca32660f6d5&mode=agent&page=1&size=100");
      const items = appsRes.data.items || [];
      // Collect all app_ids
      const appIds = items.map((item: any) => item.app_id).filter(Boolean);
      let allAgents: any[] = [];
      // For each app_id, fetch agents
      for (const appId of appIds) {
        try {
          const agentsRes = await axios.get(`https://api.dev.gcp.covasant.io/agents/?app_id=${appId}`);
          const agentsList = agentsRes.data.items || [];
          allAgents = allAgents.concat(agentsList);
        } catch (err) {
          console.error(`Error fetching agents for app_id ${appId}:`, err);
        }
      }
      setAgents(allAgents);
    } catch (error) {
      console.error("Error fetching app_ids or agents:", error);
    }
  };

  const filteredAgents = agents.filter(
    (agent: any) =>
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-success-500";
      case "inactive":
        return "bg-gray-500";
      case "failed":
        return "bg-error-500";
      case "deprecated":
        return "bg-warning-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <div className="relative">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Agents
              </span>
            </h1>
            <div className="absolute left-0 bottom-0 h-1 w-44 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
          </div>
          {/* <h1 className="font-bold text-gray-900">Agents</h1> */}
          <p className="text-gray-500 mt-1">
            Manage and monitor your AI agents
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10 py-2"
          />
        </div>
      </div>

      {/* Agents grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAgents.map((agent: any) => (
          <Link
            key={agent.id}
            to={`/agents/${agent.id}`}
            className="card hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex justify-between items-start mb-4">
              <div style={{ width: "calc(100% - 15px)" }}>
                <h3 className="text-lg font-medium text-gray-900">
                  {agent.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {agent.description}
                </p>
              </div>
              <div
                className={`h-3 w-3 rounded-full ${getStatusColor(
                  agent.status
                )}`}
              ></div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Created</span>
                <span className="text-gray-900">
                  {format(new Date(agent.created_at), "MMM dd, yyyy")}
                </span>
              </div>

              {/* <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total Calls</span>
                <span className="text-gray-900">
                  {agent.totalCalls.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Avg Cost</span>
                <span className="text-gray-900">
                  ${agent.avgCost.toFixed(3)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Error Rate</span>
                <span className="text-gray-900">
                  {(agent.errorRate * 100).toFixed(1)}%
                </span>
              </div> */}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Agents;
