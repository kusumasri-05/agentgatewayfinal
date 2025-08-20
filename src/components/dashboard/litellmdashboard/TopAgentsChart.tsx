import React, { useState, useMemo } from "react";
import {
  Card,
  Title,
  Select,
  SelectItem,
  LineChart,
  Flex,
  Text,
} from "@tremor/react";

type MetricWithMetadata = {
  metrics: {
    spend: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    api_requests: number;
    successful_requests: number;
    failed_requests: number;
    cache_read_input_tokens: number;
    cache_creation_input_tokens: number;
  };
  metadata: {
    agent_name: string;
  };
};

const sortOptions = [
  { key: "spend", label: "Spend" },
  { key: "api_requests", label: "Requests" },
  { key: "successful_requests", label: "Successful" },
  { key: "failed_requests", label: "Failed" },
  { key: "total_tokens", label: "Tokens" },
] as const;

export default function TopAgentsChart({ userSpendData, appId }) {
  const [sortKey, setSortKey] =
    useState<(typeof sortOptions)[number]["key"]>("spend");

  const chartData = useMemo(() => {
    const totals: Record<string, number> = {};
    const idToName: Record<string, string> = {};

    // Aggregate totals and store agent names
    userSpendData.results.forEach((day: any) => {
      const agents = day.breakdown?.agents || {};
      Object.entries(agents).forEach(([agentId, data]: [string, any]) => {
        const value = data.metrics?.[sortKey] || 0;
        totals[agentId] = (totals[agentId] || 0) + value;

        if (!idToName[agentId]) {
          idToName[agentId] = data.metadata?.agent_name || agentId.slice(0, 6); // fallback
        }
      });
    });

    const topAgentIds = Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([agentId]) => agentId);

    const idToDisplayName: Record<string, string> = {};
    topAgentIds.forEach((id) => {
      idToDisplayName[id] = idToName[id] || id.slice(0, 6);
    });

    // Build time series
    const series = userSpendData.results.map((day: any) => {
      const row: Record<string, any> = {
        date: day.date,
      };

      const agents = day.breakdown?.agents || {};
      topAgentIds.forEach((agentId) => {
        const displayName = idToDisplayName[agentId];
        row[displayName] = agents[agentId]?.metrics?.[sortKey] || 0;
      });

      return row;
    });

    return series;
  }, [sortKey, userSpendData]);

  const categories = useMemo(() => {
    return chartData.length > 0
      ? Object.keys(chartData[0]).filter((k) => k !== "date")
      : [];
  }, [chartData]);

  return (
    <Card className="h-full">
      <Flex justifyContent="between" alignItems="center">
        {!appId ? (
          <Title>
            Top Agents Over Time (
            {sortKey
              .split("_")
              .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
              .join(" ")}
            )
          </Title>
        ) : (
          <Title>
            Agents Metrics Over Time - (
            {sortKey
              .split("_")
              .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
              .join(" ")}
            )
          </Title>
        )}
        <Select value={sortKey} onValueChange={setSortKey} className="w-40">
          {sortOptions.map((opt) => (
            <SelectItem key={opt.key} value={opt.key}>
              {opt.label}
            </SelectItem>
          ))}
        </Select>
      </Flex>
      {!appId && <Text className="mt-4">Top 5 agents by total {sortKey}</Text>}
      <LineChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={categories}
        yAxisWidth={64}
        colors={["indigo", "cyan", "rose", "lime", "amber"]}
      />
    </Card>
  );
}
