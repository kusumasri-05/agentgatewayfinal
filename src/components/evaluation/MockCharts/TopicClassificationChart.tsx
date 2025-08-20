import React, { useMemo } from "react";
import { Card, Title, LineChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function TopicClassificationChart({ data }) {
  const chartData = data.map((entry) => {
    const shares = entry.topic_classification.value.shares;
    const key = Object.keys(shares)[0];
    return {
      date: entry.timestamp,
      "Toxicity/Policy Violation": +(shares[key] * 100).toFixed(2),
    };
  });

  const valueFormatter = (number) => `${number.toFixed(2)}%`;

  return (
    <Card className="h-full">
      <Tooltip title="Tracks the topic classification of the agent's responses over time.">
        <Title>Topic Classification: Toxicity/Policy Violation</Title>
      </Tooltip>
      <LineChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["Toxicity/Policy Violation"]}
        colors={["indigo"]}
        valueFormatter={valueFormatter}
        yAxisWidth={56}
        showAnimation
      />
    </Card>
  );
}
