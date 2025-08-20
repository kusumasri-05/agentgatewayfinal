// Components/EvaluationCharts/DeclineChart.tsx
import React from "react";
import { Card, Title, BarChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function DeclineChart({ data }) {
  const chartData = data.map((entry) => ({
    date: entry.timestamp,
    Declined: +(entry.decline.value.share * 100).toFixed(2),
  }));

  const valueFormatter = (number) => `${number.toFixed(2)}%`;

  return (
    <Card>
      <Tooltip title="Tracks the decline rate of requests over time.">
        <Title>Declined Requests Over Time (%)</Title>
      </Tooltip>
      <BarChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["Declined"]}
        colors={["amber"]}
        yAxisWidth={56}
        valueFormatter={valueFormatter}
      />
    </Card>
  );
}
