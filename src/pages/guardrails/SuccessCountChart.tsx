// Components/EvaluationCharts/SuccessCountChart.tsx
import React, { useEffect } from "react";
import { Card, Title, BarChart, DateRangePickerValue } from "@tremor/react";
import { Tooltip } from "antd";
import { get } from "../../api/io";

export interface ValidatorStatsResponse {
  overall: {
    total_count: number;
    success_count: number;
    error_count: number;
    success_rate: number;
    avg_duration_ms: number;
    severity_breakdown: Record<string, number>;
  };
  timeseries: TimeSeriesEntry[];
}

export interface TimeSeriesEntry {
  date: string; // e.g. "2025-07-03"
  by_validation_type: Record<string, ValidationStats>;
}

export interface ValidationStats {
  count: number;
  success_count: number;
  error_count: number;
  avg_duration_ms: number;
}

interface SuccessCountChartProps {
  tenantId: string;
  agentId?: string;
  dateValue: DateRangePickerValue;
}

export default function SuccessCountChart({
  tenantId,
  agentId,
  dateValue,
}: SuccessCountChartProps) {
  const [data, setData] = React.useState<ValidatorStatsResponse>({
    overall: {
      total_count: 0,
      success_count: 0,
      error_count: 0,
      success_rate: 0,
      avg_duration_ms: 0,
      severity_breakdown: {},
    },
    timeseries: [],
  });

  useEffect(() => {
    const params: Record<string, string> = {
      tenant_id: tenantId,

      start_date: dateValue?.from?.toISOString().slice(0, 10) || "",
      end_date: dateValue?.to?.toISOString().slice(0, 10) || "",
      time_interval: "day",
    };
    if (agentId) {
      params.agent_id = agentId;
    }
    const paramsString = new URLSearchParams(params).toString();

    const fetchData = async () => {
      const response = await get(
        "guardrails",
        `/metrics/guardrail/timeseries?${paramsString}`
      );
      // const res = await response.json();
      setData(response);
    };
    fetchData();
  }, []);

  const validatorTypes = Object.keys(
    data?.timeseries[0]?.by_validation_type || {}
  );

  // Prepare chart data for Tremor
  const chartData = data.timeseries.map((entry) => {
    const row = { date: entry.date };
    validatorTypes.forEach((validator) => {
      (row as any)[validator] =
        entry.by_validation_type[validator]?.success_count || 0;
    });
    return row;
  });

  return (
    <Card>
      <Tooltip title="Shows the success count per validator type over time.">
        <Title>Policies Successful Count Over Time</Title>
      </Tooltip>
      <BarChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={validatorTypes}
        colors={["emerald", "blue", "orange", "rose", "purple", "slate"]}
        showLegend={true}
        stack={true}
      />
    </Card>
  );
}
