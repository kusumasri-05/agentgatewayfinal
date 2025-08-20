import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  PlayCircle,
  CheckCircle,
  CircleDashed,
  XCircle,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { get, post } from "../api/io";
import { instances } from "../api/instances";
import { Modal, Input, Select, Button } from "antd";

const getStatusIcon = (status: any) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return <CheckCircle color="green" />;
    case "running":
      return <Loader2 className="animate-spin" color="blue" />;
    case "pending":
      return <CircleDashed color="gray" />;
    case "failed":
      return <XCircle color="red" />;
  }
};

const getStatusColor = (status: any) => {
  switch (status) {
    case "Completed":
      return "green";
    case "Running":
      return "blue";
    case "Pending":
      return "gray";
    case "Failed":
      return "red";
  }
};

const EvidentlyAnalytics: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [allowEvaluation, setAllowEvaluation] = useState(true);
  const ws = useRef(null as any);
  const isGCP = true;
  const [showModal, setShowModal] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const providerOptions = [
    "Evidently",
    "Vertex AI Evaluation",
    "Langfuse"
  ];
  const [endpoint, setEndpoint] = useState("");
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  const connectWebSocket = (report_id: any) => {
    // Avoid multiple connections
    if (ws.current) return;

    ws.current = new WebSocket(
      `ws://${instances.report.baseUrl
        .replace("https://", "")
        .replace("http://", "")}/get_status`
    );

    ws.current.onopen = () => {
      console.log("Connected to WebSocket");
      setConnected(true);
      ws.current.send("Hello server!");
    };

    ws.current.onmessage = (event: any) => {
      console.log("WebSocket Message", event);
      if (event?.data?.toLowerCase() == "done") {
        if (ws.current) {
          ws.current.close();
          fetchJobs();
        }
        setAllowEvaluation(true);
      }
    };

    ws.current.onerror = (error: any) => {
      console.error("WebSocket error:", error);
    };

    ws.current.onclose = () => {
      console.log("WebSocket disconnected");
      setAllowEvaluation(true);
      setConnected(false);
      ws.current = null;
    };
  };

  useEffect(() => {
    fetchJobs();
    fetchAgentsAndProviders();
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let res: any = [];
      if (isGCP) {
        res = await get("agentRegistry", `/v2/api/gcp/v1/list-evaluation`);
      } else {
        res = await get("report", `/api/reports`);
      }
      setJobs(res || []);
    } catch (error) {
      console.error("Error fetching Jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentsAndProviders = async () => {
    try {
      const [agentsRes] = await Promise.all([
        get("main", "/apps/?mode=agent"),
      ]);
      const allAgents = [...agentsRes];
      setAgents(allAgents);
    } catch (error) {
    }
  };

  const openEvaluationModal = () => {
    setSelectedAgent("");
    setSelectedProvider("");
    setShowModal(true);
  };

  const handleRunEvaluation = async () => {
    try {
      setAllowEvaluation(false);
      setShowModal(false);
      const res: any = await post("report", `/api/evaluate`, {
        agent_id: selectedAgent,
        framework: selectedProvider?.toLowerCase(),
      });
      connectWebSocket(res?.report_id);
      fetchJobs();
    } catch (error) {
      setAllowEvaluation(true);
      console.error("Error running Evaluation:", error);
    }
  };

  return (
    <div className="p-4 font-sans text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 mt-2">
          <div>
            <div className="relative">
              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                  Reports
                </span>
              </h1>
              <div className="absolute left-0 -bottom-1 h-1 w-16 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
            </div>
            <p className="text-gray-500 mt-3">
              Monitor, evaluate, and analyze your AI agent reports.
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          <button
            className="btn-secondary text-sm flex items-center"
            onClick={fetchJobs}
            disabled={loading}
          >
            <RefreshCw size={16} className="mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </button> 
          {/* <button
            onClick={openEvaluationModal}
            disabled={!allowEvaluation}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium btn-primary
                    rounded-full shadow transition-all duration-200 disabled:opacity-40"
            title="Run new evaluation"
          >
            <PlayCircle size={18} />
            Run Evaluation
          </button> */}
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-400 mb-4" />
          <span className="text-gray-500 text-base">Loading reports...</span>
        </div>
      ) : (
        <div className="bg-white shadow rounded-2xl overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Report ID</th>
                  <th className="px-6 py-4">Agent ID</th>
                  <th className="px-6 py-4">Agent Name</th>
                  <th className="px-6 py-4">Status</th>
                  {/* Hide Actions column if isGCP */}
                  {!isGCP && <th className="px-6 py-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {jobs.map((job) => (
                  <tr
                    key={job.report_id}
                    className="hover:bg-gray-50 transition-all"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {job.report_id}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {job.agent_id}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {job.agent_name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2">
                        {getStatusIcon(job.status)}
                        <span
                          className={`text-sm font-medium ${getStatusColor(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                      </div>
                    </td>
                    {/* Hide Actions cell if isGCP */}
                    {!isGCP && (
                      <td className="px-6 py-4 text-right">
                        {job.status.toLowerCase() === "completed" && (
                          <Link
                            to={`/analytics/${job.report_id}`}
                            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition"
                          >
                            View <ExternalLink size={14} className="ml-1" />
                          </Link>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Run Evaluation */}
      {!!isGCP && showModal && (
        <Modal
          title={
            <div className="flex flex-col">
              <span className="text-2xl font-extrabold bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Run New Evaluation
              </span>
              <span className="text-sm text-gray-500 font-normal mt-1">Configure and launch a new evaluation job for your agent.</span>
            </div>
          }
          open={showModal}
          onCancel={() => setShowModal(false)}
          footer={null}
          centered
          width={480}
        >
          <div className="pt-2">
            <div className="mb-5">
              <label className="block text-sm font-medium mb-2">Agent</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="input py-1.5 text-sm w-full min-w-28"
                id="agent-select"
                name="status"
              >
                <option value="">Select Agent</option>
                {agents.map((agent: any) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-5">
              <label className="block text-sm font-medium mb-2">Framework</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="input py-1.5 text-sm w-full min-w-28"
                id="framework-select"
                name="status"
              >
                <option value="">Select Framework</option>
                {providerOptions.map((provider: string) => (
                  <option key={provider} value={provider}>
                    {provider.charAt(0).toUpperCase() + provider.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t mt-6">
              <Button
                onClick={() => setShowModal(false)}
                style={{ marginRight: 8 }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleRunEvaluation}
                disabled={!selectedAgent || !selectedProvider}
              >
                Save
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default EvidentlyAnalytics;
