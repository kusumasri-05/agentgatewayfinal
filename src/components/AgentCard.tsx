import React, { useState } from "react";
import { Card, CardTitle } from "./ui/Card";
import StatusIndicator from "./ui/StatusIndicator";
import { formatDate, timeAgo, formatPercentage } from "../utils/formatters";
import { Bot, CheckCircle } from "lucide-react";
import { post } from "../api/io";

interface AgentCardProps {
  agent: any;
  onClick: (agentId: string, agent: any) => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick }) => {
  // Helper to check if agent is from GCP
  const isGCP = (agent?.provider_type && ["gcp", "vertex_ai"].includes(agent?.provider_type?.toLowerCase()));
  const [evaluating, setEvaluating] = useState(false);

  const evaluateGCPAgent = async () => {
    setEvaluating(true);
    try {
      const res = await post("agentRegistry", "/v2/api/gcp/v1/evaluation", {
        agent_id: agent?.app_id,
      });
      console.log(res);
    } catch (error) {
      console.log(error);
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <Card
      className="group relative h-full rounded-3xl border border-gray-200 dark:border-gray-800 
             bg-white dark:bg-gray-900 shadow-sm hover:shadow-lg transition-all duration-300 
             hover:scale-[1.015] p-6 cursor-pointer overflow-hidden"
    >
      {/* Modern gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-40%] right-[-40%] w-[220px] h-[220px] 
               rounded-full bg-gradient-to-tr from-indigo-400 via-purple-400 to-pink-400 
               opacity-20 blur-3xl dark:opacity-10"
      />

      {/* Content - ensure it is above gradient */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 transition-transform duration-300 group-hover:scale-110">
              <Bot className="h-6 w-6 text-gray-600 dark:text-gray-300" />
            </div>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              {(agent.name || "Agent").charAt(0).toUpperCase() + (agent.name || "Agent").slice(1)}
            </CardTitle>
          </div>
          <div className="flex flex-col gap-1">
            <StatusIndicator status={agent.status} />
            {isGCP && (
              <span className="ml-auto mb-1 inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200 shadow-sm">
                GCP
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p
          className="text-sm text-gray-500 dark:text-gray-400 mt-4 line-clamp-2 leading-relaxed"
          title={
            agent.description || "This is an agent capable of executing tasks."
          }
        >
          {!agent.description || agent.description.length < 5
            ? "This is an agent capable of executing tasks."
            : agent.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
          <div>
            <p className="text-xs font-medium uppercase text-gray-400 mb-1">
              Success
            </p>
            <p className="text-gray-900 dark:text-white font-semibold">
              {formatPercentage(90 + Math.random() * 10)}
            </p>
          </div>
          {!isGCP && (
            <>
              <div>
                <p className="text-xs font-medium uppercase text-gray-400 mb-1">
                  Last Active
                </p>
                <p className="text-gray-900 dark:text-white font-semibold">
                  {timeAgo(agent.updated_at)}
                </p>
              </div>
            </>
          )}
          <div>
            <p className="text-xs font-medium uppercase text-gray-400 mb-1">
              Created
            </p>
            <p className="text-gray-900 dark:text-white font-semibold">
              {formatDate(agent.created_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Clickable Overlay */}
      <div
        className="absolute inset-0 z-20"
        onClick={() => onClick(agent?.app_id, agent)}
      />

      {/* Evaluation Button for GCP Agents - Bottom of Card, show on hover only, premium UI/UX */}
      {isGCP && (
        <div className="relative left-0 right-0 bottom-0 px-6 pt-3 pb-4 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border-t border-gray-200 dark:border-gray-700 z-40 rounded-b-3xl shadow-lg opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto">
          <button
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-2 px-4 rounded-xl shadow-lg transition-all duration-200 text-base focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transform hover:scale-105 active:scale-100 pointer-events-auto disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={e => {
              e.stopPropagation();
              evaluateGCPAgent();
            }}
            tabIndex={0}
            disabled={evaluating}
          >
            {evaluating ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
              </svg>
            ) : (
              <CheckCircle className="w-5 h-5 text-white opacity-90" />
            )}
            {evaluating ? 'Evaluating...' : 'Evaluation'}
          </button>
        </div>
      )}
    </Card>
  );
};

export default AgentCard;
