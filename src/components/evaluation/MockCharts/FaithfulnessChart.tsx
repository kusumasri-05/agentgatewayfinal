// Components/EvaluationCharts/FaithfulnessChart.tsx
import React from "react";
import { Card, Title, BarChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function FaithfulnessChart({ data }) {
  const chartData = data.map((entry) => ({
    date: entry.timestamp,
    Faithful: +(entry.faithfulness.value.shares.FAITHFUL * 100).toFixed(2),
    Unfaithful: +(entry.faithfulness.value.shares.UNFAITHFUL * 100).toFixed(2),
    Unknown: +(entry.faithfulness.value.shares.UNKNOWN * 100).toFixed(2),
  }));

  const valueFormatter = (number) => `${number}%`;

  return (
    <Card>
      <Tooltip title="Tracks the faithfulness of the agent's responses over time.">
        <Title>Faithfulness Over Time (%)</Title>
      </Tooltip>
      <BarChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["Faithful", "Unfaithful", "Unknown"]}
        colors={["emerald", "rose", "slate"]}
        showLegend={true}
        stack={true}
        valueFormatter={valueFormatter}
      />
    </Card>
  );
}
