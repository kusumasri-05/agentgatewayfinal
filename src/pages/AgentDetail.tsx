import React, { useState, useEffect, useCallback, useMemo } from "react";
import AgentLoading from "../components/AgentLoading";
import { useParams, Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  Activity,
  Clock,
  AlertTriangle,
  DollarSign,
  RefreshCw,
  Globe,
} from "lucide-react";

import { GrAppsRounded } from "react-icons/gr";
import AgentPerformance from "./AgentTab/AgentPerformance";
import LLMPerformance from "./AgentTab/LLMPerformance";
import EnterpriseUseage from "./AgentTab/EnterpriseUseage";
import CostAndResource from "./AgentTab/CostAndResource";
import SecurityAndCompilance from "./AgentTab/SecurityAndCompilance";
import QualityReliability from "./AgentTab/QualityReliability";
import FeedbackAndHitl from "./AgentTab/FeedbackAndHitl";
import axios from "axios";
import { getTenantFromDomain } from "../main";
import { get } from "../api/io";
import { formatNumber } from "../utils/formatters";
import { instances } from "../api/instances";
import { DateRangePickerValue, Dialog } from "@tremor/react";
import Dashboard from "./Dashboard";
import DateRangePicker from "../components/dashboard/litellmdashboard/DateRangePicker";
import AgentPolicy from "./guardrails/AgentPolicy";
import SuccessCountChart from "./guardrails/SuccessCountChart";
import { useAgent } from "../context/AgentsContext";



const AgentDetail: React.FC = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const [metrics, setMetrics] = useState({} as any);
  const [agent, setAgent] = useState<any>({});
  const [isGuardrailsDialogOpen, setIsGuardrailsDialogOpen] = useState(false);
  const { tenant_id } = useAgent();
  const navigate = useNavigate();

  const handleViewPolicies = () => {
    navigate(`/agent-policy/${agentId}`, { state: { agentName: agent.name } });
  };

  // Separate loading states
  const [initialLoading, setInitialLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [agentLoading, setAgentLoading] = useState(true);

  const [dateValue, setDateValue] = useState<DateRangePickerValue>({
    from: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    to: new Date(),
  });

  const [activeTab, setActiveTab] = useState<
    | "agent_performance"
    | "llm_performance"
    | "enterprise_usage_adoption"
    | "cost_resource_utilization"
    | "security_compliance"
    | "quality_reliability"
    | "feedback_hitl"
  >("agent_performance");

  const isGCP = localStorage.getItem("isGCPAgent") == "true";

  // Fetch metrics function with separate loading state
  const fetchMetrics = useCallback(async () => {
    if (!dateValue.from || !dateValue.to) return;

    const start = format(dateValue.from, "yyyy-MM-dd");
    const end = format(dateValue.to, "yyyy-MM-dd");

    setMetricsLoading(true);
    try {
      if (isGCP) {
        const metricsRes = await get(
          "agentRegistry",
          `/v2/api/gcp/v1/fetch-agent-metrices?agent_id=${agentId}`
        );
        const res = metricsRes.length ? metricsRes[metricsRes.length - 1] : {};
        setMetrics({
          ...res?.metrics,
          average_latency_per_query: res?.average_latency_per_query,
          total_cost: res?.total_cost,
          input_tokens: res?.input_tokens,
          output_tokens: res?.output_tokens,
        });
      } else {
        const res = await axios.get(
          `https://aifabric-litellm.covasant.io/v2/usage/metrics?start_date=${start}&end_date=${end}&app_id=${agentId}`
        );
        let response: any = {
          data: {},
        };
        try {
          response = await axios.get(
            `${instances.report.baseUrl}/api/metrics`,
            {
              headers: {
                "X-Tenant": getTenantFromDomain(),
              },
            }
          );
        } catch (error) { }
        // Merge real response with mock metrics
        setMetrics({ ...res.data, ...response.data });
        // console.log("Metrics fetched:", { ...res.data, ...response.data });
      }
    } catch (err) {
      console.error("Error fetching metrics:", err);
    } finally {
      setMetricsLoading(false);
    }
  }, [dateValue]);

  const fetchAgent = useCallback(async () => {
    setAgentLoading(true);
    try {
      // const res = await get(
      //   "main",
      //   `https://api-dev.covasant.io/apps/${agentId}`
      // );
      const res = await get(
        "agentRegistry",
        `/v2/api/app-registry/v1/apps/all-details?app_id=${agentId}`
      );
      setAgent(res?.items?.[0] || []);
    } catch (error) {
      console.error("Error fetching Agents:", error);
    } finally {
      setAgentLoading(false);
    }
  }, [agentId]);

  // Initial load effect
  useEffect(() => {
    const initializeData = async () => {
      setInitialLoading(true);
      await Promise.all([fetchMetrics(), fetchAgent()]);
      setInitialLoading(false);
    };

    initializeData();
  }, []);

  // Metrics update effect (when date range changes)
  useEffect(() => {
    if (!initialLoading) {
      fetchMetrics();
    }
  }, [dateValue, fetchMetrics, initialLoading]);

  // Memoize the tab content components
  const tabContent = useMemo(() => {
    const TabComponent = () => {
      switch (activeTab) {
        case "agent_performance":
          return <AgentPerformance metrics={metrics} isGCP={isGCP} />;
        case "llm_performance":
          return <LLMPerformance metrics={metrics} />;
        case "enterprise_usage_adoption":
          return <EnterpriseUseage metrics={metrics} />;
        case "cost_resource_utilization":
          return <CostAndResource metrics={metrics} />;
        case "security_compliance":
          return <SecurityAndCompilance metrics={metrics} />;
        case "quality_reliability":
          return <QualityReliability metrics={metrics} />;
        case "feedback_hitl":
          return <FeedbackAndHitl metrics={metrics} />;
        default:
          return <AgentPerformance metrics={metrics} isGCP={isGCP} />;
      }
    };

    return (
      <div className="relative">
        {metricsLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-5 w-5 animate-spin text-primary-500" />
              <span className="text-sm text-gray-600">Updating metrics...</span>
            </div>
          </div>
        )}
        <TabComponent />
      </div>
    );
  }, [activeTab, metrics, metricsLoading]);

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-screen">
        <AgentLoading
          message="Loading agent details..."
          description="Please wait while we fetch agent information and metrics."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 ">
      {/* Header with back button */}
      <div className="flex items-center justify-between mt-2 mb-4">
        <div className="flex items-center space-x-3">
          <Link
            to="/agents"
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft size={22} />
          </Link>
          <h2 className="font-bold text-gray-900 dark:text-white text-xl">
            Agent Summary
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            className="flex items-center space-x-2 px-3 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-700 dark:hover:text-blue-400 transition-colors font-medium shadow-sm border border-blue-500 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            style={{
              boxShadow: "0 2px 8px 0 rgba(0, 123, 255, 0.10)",
              transition: "box-shadow 0.2s",
              borderWidth: "2px",
            }}
            onClick={() => setIsGuardrailsDialogOpen(true)}
          >
            <GrAppsRounded className="text-xl group-hover:text-blue-500 transition-colors" />
            <span className="group-hover:text-blue-700 transition-colors">
              Guardrails
            </span>
          </button>
          <button
            type="button"
            className="flex items-center space-x-2 px-3 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-700 dark:hover:text-blue-400 transition-colors font-medium shadow-sm border border-blue-500 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            style={{
              boxShadow: "0 2px 8px 0 rgba(0, 123, 255, 0.10)",
              transition: "box-shadow 0.2s",
              borderWidth: "2px",
            }}
            onClick={handleViewPolicies}
          >
            <GrAppsRounded className="text-xl group-hover:text-blue-500 transition-colors" />
            <span className="group-hover:text-blue-700 transition-colors">
              View Agent Policies
            </span>
          </button>
        </div>
      </div>
      {!isGCP && (
        <DateRangePicker
          dateValue={dateValue}
          setDateValue={setDateValue}
          from={"agent"}
        />
      )}

      {/* Agent summary */}

      <div className="card p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-md">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div className="flex items-start space-x-3">
            {/* Status Dot */}

            {/* Name + Description */}
            <div className="flex flex-col space-y-1">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {agentLoading
                  ? "Loading..."
                  : agent.name
                    ? agent.name.charAt(0).toUpperCase() + agent.name.slice(1)
                    : "Agent Name"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {agentLoading
                  ? "Loading..."
                  : agent.description
                    ? agent.description
                    : "No description available"}
              </p>
            </div>
          </div>
        </div>

        {/* Grid Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Status */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <Activity size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Status</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {isGCP
                ? "Active"
                : agentLoading
                  ? "..."
                  : agent.status || "Unknown"}
            </p>
          </div>

          {/* Created At */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <Clock size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Created At</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {agentLoading
                ? "..."
                : format(
                  new Date(agent?.created_at || new Date()),
                  "MMM dd, yyyy"
                )}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <Globe size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Visibility</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
              {agentLoading
                ? "..."
                : agent.is_marketplace_enabled
                  ? "Public"
                  : "Private"}
            </p>
          </div>

          {/* Avg Latency */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <Clock size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Avg Latency</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {metricsLoading
                ? "..."
                : `${((metrics?.average_latency_per_query || 0) / 1000).toFixed(
                  3
                )} ms`}{" "}
            </p>
          </div>

          {/* Total Cost */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <DollarSign size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Total Cost</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {metricsLoading
                ? "..."
                : !Number.isFinite(metrics?.total_cost)
                  ? "-"
                  : `$${formatNumber(metrics?.total_cost)}`}
            </p>
          </div>

          {/* Error Rate */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
              <AlertTriangle size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Error Rate</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {metricsLoading ? "..." : `${metrics?.error_rate || 0.23} %`}
            </p>
          </div>

          {/* GCP Only: Input Tokens */}
          {isGCP && metrics?.input_tokens && (
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-xs font-medium uppercase">
                  Input Tokens
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {metricsLoading ? "..." : metrics?.input_tokens ?? "-"}
              </p>
            </div>
          )}
          {/* GCP Only: Output Tokens */}
          {isGCP && metrics?.output_tokens && (
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="flex items-center text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-xs font-medium uppercase">
                  Output Tokens
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {metricsLoading ? "..." : metrics?.output_tokens ?? "-"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dashboard - hide if GCP */}
      {!isGCP && (
        <>
          <Dashboard
            appId={agentId}
            dateRange={dateValue}
            key={`${dateValue.from?.toString() ?? ""}-${dateValue.to?.toString() ?? ""
              }`}
            metricsLoading={metricsLoading}
            agentFlow={true}
          />
        </>
      )}

      <SuccessCountChart
        tenantId={tenant_id}
        agentId={agentId}
        dateValue={dateValue}
      />

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6 pr-4">
        <nav className="flex space-x-6 overflow-x-auto scroll-smooth whitespace-nowrap hide-scrollbar">
          <button
            onClick={() => setActiveTab("agent_performance")}
            className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "agent_performance"
              ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
              : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
          >
            Agent Performance
          </button>
          {!isGCP && (
            <>
              <button
                onClick={() => setActiveTab("llm_performance")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "llm_performance"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                LLM Performance
              </button>
              <button
                onClick={() => setActiveTab("security_compliance")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "security_compliance"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                Security & Compliance
              </button>
              <button
                onClick={() => setActiveTab("enterprise_usage_adoption")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "enterprise_usage_adoption"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                Enterprise Usage & Adoption
              </button>

              <button
                onClick={() => setActiveTab("cost_resource_utilization")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "cost_resource_utilization"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                Cost & Resource Utilization
              </button>

              <button
                onClick={() => setActiveTab("quality_reliability")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "quality_reliability"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                Quality & Reliability
              </button>
              <button
                onClick={() => setActiveTab("feedback_hitl")}
                className={`py-3 px-4 font-bold text-sm transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ${activeTab === "feedback_hitl"
                  ? "border-b-4 border-blue-500 text-blue-700 shadow-md"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
              >
                Feedback & HITL
              </button>
            </>
          )}
        </nav>
      </div>

      {/* Tab Content */}
      <div>{tabContent}</div>

      <Dialog
        open={isGuardrailsDialogOpen}
        onClose={() => setIsGuardrailsDialogOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <div className="relative w-[100%] h-[100%] overflow-y-auto bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6">
            <button
              onClick={() => setIsGuardrailsDialogOpen(false)}
              className="absolute top-2 right-5 text-gray-500 hover:text-gray-800 dark:hover:text-white z-10 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-none p-2 transition-colors"
              aria-label="Close"
            >
              ✖
            </button>
            <div className="p-2">
              <AgentPolicy
                agentName={
                  agent.name
                    ? agent.name.charAt(0).toUpperCase() + agent.name.slice(1)
                    : ""
                }
                agentId={agentId}
                dateValue={dateValue}
              />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default AgentDetail;
