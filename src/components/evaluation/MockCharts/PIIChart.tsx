// Components/EvaluationCharts/PIIChart.tsx
import React from "react";
import { Card, Title, LineChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function PIIChart({ data }) {
  const chartData = data.map((entry) => {
    const questionPIIShare = entry.question_pii?.value?.share?.PII ?? 0;
    const answerPIIShare = entry.answer_pii?.value?.shares?.PII ?? 0;

    return {
      date: entry.timestamp,
      "Question PII": +(questionPIIShare * 100).toFixed(2),
      "Answer PII": +(answerPIIShare * 100).toFixed(2),
    };
  });

  const valueFormatter = (number) => `${number.toFixed(2)}%`;

  return (
    <Card>
      <Tooltip title="Tracks the presence of PII in questions and answers over time.">
        <Title>PII Presence Over Time (%)</Title>
      </Tooltip>
      <LineChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["Question PII", "Answer PII"]}
        colors={["rose", "amber"]}
        valueFormatter={valueFormatter}
        yAxisWidth={56}
        showAnimation
      />
    </Card>
  );
}
