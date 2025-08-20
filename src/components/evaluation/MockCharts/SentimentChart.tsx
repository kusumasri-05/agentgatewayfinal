import { Card, Title, BarChart } from "@tremor/react";
import { Tooltip } from "antd";

export default function SentimentChart({ data }) {
  const chartData = data.map((entry) => ({
    date: entry.timestamp,
    Positive: +(entry.sentiment.value.shares.positive * 100).toFixed(2),
    Neutral: +(entry.sentiment.value.shares.neutral * 100).toFixed(2),
    Negative: +(entry.sentiment.value.shares.negative * 100).toFixed(2),
  }));

  const valueFormatter = (number) => `${number.toFixed(2)}%`;

  return (
    <Card>
      <Tooltip title="Tracks how positive, neutral, and negative sentiments vary over time.">
        <Title>Sentiment Distribution Over Time (%)</Title>
      </Tooltip>
      <BarChart
        className="mt-6 h-72"
        data={chartData}
        index="date"
        categories={["Positive", "Neutral", "Negative"]}
        colors={["emerald", "amber", "rose"]}
        showLegend={true}
        stack={true}
        valueFormatter={valueFormatter}
        yAxisWidth={60}
      />
    </Card>
  );
}
