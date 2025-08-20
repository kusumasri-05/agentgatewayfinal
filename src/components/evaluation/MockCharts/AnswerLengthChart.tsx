import React, { useMemo } from "react";
import { Card, Title, LineChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function AnswerLengthChart({ data }) {
  const chartData = useMemo(() => {
    return data.map((entry) => ({
      date: entry.timestamp,
      AnswerLength: entry.answer_length?.value || 0,
    }));
  }, [data]);

  return (
    <Card className="h-full">
      <Tooltip title="Tracks the average answer length over time.">
        <Title>Average Answer Length Over Time</Title>
      </Tooltip>
      <LineChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["AnswerLength"]}
        colors={["purple"]}
        yAxisWidth={64}
      />
    </Card>
  );
}
