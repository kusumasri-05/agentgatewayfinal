import {
  AreaChart,
  BarChart,
  Card,
  Select,
  SelectItem,
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
  Title,
} from "@tremor/react";
import { useState } from "react";

const allMetrics = [
  "metrics.spend",
  "metrics.api_requests",
  "metrics.successful_requests",
  "metrics.failed_requests",
  "metrics.total_tokens",
];

const colorMap = {
  "metrics.spend": "cyan",
  "metrics.api_requests": "green",
  "metrics.successful_requests": "blue",
  "metrics.failed_requests": "red",
  "metrics.total_tokens": "orange",
};

const DailySpendCard = ({ userSpendData }) => {
  const [selectedMetric, setSelectedMetric] = useState("metrics.spend");
  const [selectedTab, setSelectedTab] = useState(1);
  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Title className="text-lg font-semibold">
            {selectedMetric === "default"
              ? "All Metrics"
              : `Daily ${selectedMetric
                  .replace("metrics.", "")
                  .split("_")
                  .map(
                    (word) =>
                      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                  )
                  .join(" ")}`}
          </Title>

          <Select
            defaultValue="metrics.spend"
            onValueChange={(value) => setSelectedMetric(value)}
            className="w-60"
          >
            <SelectItem value="default">All Metrics</SelectItem>
            <SelectItem value="metrics.spend">Spend ($)</SelectItem>
            <SelectItem value="metrics.api_requests">API Requests</SelectItem>
            <SelectItem value="metrics.successful_requests">
              Successful
            </SelectItem>
            <SelectItem value="metrics.failed_requests">Failed</SelectItem>
            <SelectItem value="metrics.total_tokens">Total Tokens</SelectItem>
          </Select>
        </div>

        <TabGroup index={selectedTab} onIndexChange={setSelectedTab}>
          <TabList className="flex justify-center bg-white rounded-lg p-1 gap-6 shadow-sm border border-gray-200 mx-auto w-max">
            <Tab
              className={`px-4 py-1.5 text-sm rounded-md transition font-medium
            ${
              selectedTab === 0
                ? "bg-white text-cyan-600 shadow border border-cyan-400"
                : "text-gray-600 hover:bg-white hover:text-cyan-500"
            }`}
            >
              Bar
            </Tab>

            <Tab
              className={`px-4 py-1.5 text-sm rounded-md transition font-medium
            ${
              selectedTab === 1
                ? "bg-white text-cyan-600 shadow border border-cyan-400"
                : "text-gray-600 hover:bg-white hover:text-cyan-500"
            }`}
            >
              Area
            </Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <BarChart
                className="mt-10 h-60"
                data={[...(userSpendData?.results || [])].sort(
                  (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
                )}
                index="date"
                categories={
                  selectedMetric === "default" ? allMetrics : [selectedMetric]
                }
                colors={
                  selectedMetric === "default"
                    ? allMetrics.map((cat) => colorMap[cat])
                    : ["cyan"]
                }
                valueFormatter={(value) =>
                  selectedMetric === "metrics.spend"
                    ? `${value.toFixed(2)}`
                    : value.toLocaleString()
                }
                yAxisWidth={100}
                showLegend={selectedMetric === "default"}
              />
            </TabPanel>

            <TabPanel>
              <AreaChart
                className="mt-4 h-60"
                data={[...(userSpendData?.results || [])].sort(
                  (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
                )}
                index="date"
                categories={
                  selectedMetric === "default" ? allMetrics : [selectedMetric]
                }
                colors={
                  selectedMetric === "default"
                    ? allMetrics.map((cat) => colorMap[cat])
                    : ["cyan"]
                }
                valueFormatter={(value) =>
                  selectedMetric === "metrics.spend"
                    ? `${value.toFixed(2)}`
                    : value.toLocaleString()
                }
                yAxisWidth={100}
                showLegend={selectedMetric === "default"}
              />
            </TabPanel>
          </TabPanels>
        </TabGroup>
      </Card>
    </>
  );
};
export default DailySpendCard;
