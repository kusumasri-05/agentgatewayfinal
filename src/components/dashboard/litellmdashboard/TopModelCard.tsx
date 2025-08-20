import { BarChart, Card, Title } from "@tremor/react";

const TopModelCard = ({ getTopModels }) => {
  return (
    <>
      <Card className="h-full">
        <div className="flex justify-between items-center mb-4">
          <Title>Top Models</Title>
        </div>
        <BarChart
          className="mt-4"
          data={getTopModels()}
          index="key"
          categories={["spend"]}
          colors={["cyan"]}
          valueFormatter={(value) => `${value.toFixed(2)}`}
          layout="vertical"
          yAxisWidth={200}
          showLegend={false}
          customTooltip={({ payload, active }) => {
            if (!active || !payload?.[0]) return null;
            const data = payload[0].payload;
            return (
              <div className="bg-white p-4 shadow-lg rounded-lg border">
                <p className="font-bold">{data.key}</p>
                <p className="text-cyan-500">Spend: ${data.spend.toFixed(2)}</p>
                <p className="text-gray-600">
                  Total Requests: {data.requests.toLocaleString()}
                </p>
                <p className="text-green-600">
                  Successful: {data.successful_requests.toLocaleString()}
                </p>
                <p className="text-red-600">
                  Failed: {data.failed_requests.toLocaleString()}
                </p>
                <p className="text-gray-600">
                  Tokens: {data.tokens.toLocaleString()}
                </p>
              </div>
            );
          }}
        />
      </Card>
    </>
  );
};

export default TopModelCard;
