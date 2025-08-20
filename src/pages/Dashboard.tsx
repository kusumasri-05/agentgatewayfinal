import React, { useState, useEffect } from "react";
import {
  Grid,
  Col,
  TabGroup,
  TabList,
  Tab,
  TabPanel,
  TabPanels,
  DateRangePickerValue,
} from "@tremor/react";
import DateRangePicker from "../components/dashboard/litellmdashboard/DateRangePicker";
import {
  ActivityMetrics,
  processActivityData,
} from "../components/dashboard/litellmdashboard/activity_metrics";
import { MetricWithMetadata } from "../../src/types";
import TopAgentsChart from "../components/dashboard/litellmdashboard/TopAgentsChart";
import TotalSpendCard from "../components/dashboard/litellmdashboard/TotalSpendCard";
import UseageMetrics from "../components/dashboard/litellmdashboard/UseageMetrics";
import TopModelCard from "../components/dashboard/litellmdashboard/TopModelCard";
import { TopProviderCard } from "../components/dashboard/litellmdashboard/TopProviderCard";
import DailySpendCard from "../components/dashboard/litellmdashboard/DailySpendCard";
import { get } from "../api/io";
import EvaluationMetrics from "../components/evaluation/EvaluationMetrics";
// import PromptChatComponent from "../components/dashboard/PromptChatComponent";

interface DashboardProps {
  accessToken?: string;
  userID?: string;
  userRole?: string;
  premiumUser?: boolean;
  appId?: string;
  dateRange?: any;
  metricsLoading?: boolean;
  agentFlow?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({
  accessToken,
  userID,
  userRole,
  appId,
  dateRange,
  metricsLoading,
  agentFlow = false,
}) => {
  const [dateValue, setDateValue] = useState<DateRangePickerValue>(
    appId
      ? dateRange
      : {
          from: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          to: new Date(),
        }
  );

  const [userSpendData, setUserSpendData] = useState<{
    results: any[];
    metadata: any;
  }>({ results: [], metadata: {} });

  const fetchUserSpendData = async () => {
    if (!dateValue.from || !dateValue.to) return;
    const startTime = dateValue.from
      ?.toLocaleDateString("en-CA")
      ?.split("T")?.[0];
    const endTime = dateValue.to?.toLocaleDateString("en-CA")?.split("T")?.[0];

    try {
      const res = await get(
        "liteLLM",
        `/v2/metrics/activity?start_date=${startTime}&end_date=${endTime}${
          appId ? `&app_id=${appId}` : ""
        }`
      );
      setUserSpendData(res as any);
    } catch (error) {
      console.error("Error fetching user spend data:", error);
      throw error;
    }
  };

  useEffect(() => {
    fetchUserSpendData();
  }, [dateValue]);

  const totalSpend = userSpendData.metadata?.total_spend || 0;

  const getTopModels = () => {
    const modelSpend: { [key: string]: MetricWithMetadata } = {};
    userSpendData.results.forEach((day) => {
      Object.entries(day.breakdown.models || {}).forEach(
        ([model, metrics]: any) => {
          if (!modelSpend[model]) {
            modelSpend[model] = {
              metrics: {
                spend: 0,
                prompt_tokens: 0,
                completion_tokens: 0,
                total_tokens: 0,
                api_requests: 0,
                successful_requests: 0,
                failed_requests: 0,
                cache_read_input_tokens: 0,
                cache_creation_input_tokens: 0,
              },
              metadata: {},
            };
          }
          modelSpend[model].metrics.spend += metrics.metrics.spend;
          modelSpend[model].metrics.prompt_tokens +=
            metrics.metrics.prompt_tokens;
          modelSpend[model].metrics.completion_tokens +=
            metrics.metrics.completion_tokens;
          modelSpend[model].metrics.total_tokens +=
            metrics.metrics.total_tokens;
          modelSpend[model].metrics.api_requests +=
            metrics.metrics.api_requests;
          modelSpend[model].metrics.successful_requests +=
            metrics.metrics.successful_requests || 0;
          modelSpend[model].metrics.failed_requests +=
            metrics.metrics.failed_requests || 0;
          modelSpend[model].metrics.cache_read_input_tokens +=
            metrics.metrics.cache_read_input_tokens || 0;
          modelSpend[model].metrics.cache_creation_input_tokens +=
            metrics.metrics.cache_creation_input_tokens || 0;
        }
      );
    });

    return Object.entries(modelSpend)
      .map(([model, metrics]) => ({
        key: model,
        spend: metrics.metrics.spend,
        requests: metrics.metrics.api_requests,
        successful_requests: metrics.metrics.successful_requests,
        failed_requests: metrics.metrics.failed_requests,
        tokens: metrics.metrics.total_tokens,
      }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);
  };

  const getProviderSpend = () => {
    const providerSpend: { [key: string]: MetricWithMetadata } = {};
    userSpendData.results.forEach((day) => {
      Object.entries(day.breakdown.providers || {}).forEach(
        ([provider, metrics]: any) => {
          if (!providerSpend[provider]) {
            providerSpend[provider] = {
              metrics: {
                spend: 0,
                prompt_tokens: 0,
                completion_tokens: 0,
                total_tokens: 0,
                api_requests: 0,
                successful_requests: 0,
                failed_requests: 0,
                cache_read_input_tokens: 0,
                cache_creation_input_tokens: 0,
              },
              metadata: {},
            };
          }
          providerSpend[provider].metrics.spend += metrics.metrics.spend;
          providerSpend[provider].metrics.prompt_tokens +=
            metrics.metrics.prompt_tokens;
          providerSpend[provider].metrics.completion_tokens +=
            metrics.metrics.completion_tokens;
          providerSpend[provider].metrics.total_tokens +=
            metrics.metrics.total_tokens;
          providerSpend[provider].metrics.api_requests +=
            metrics.metrics.api_requests;
          providerSpend[provider].metrics.successful_requests +=
            metrics.metrics.successful_requests || 0;
          providerSpend[provider].metrics.failed_requests +=
            metrics.metrics.failed_requests || 0;
          providerSpend[provider].metrics.cache_read_input_tokens +=
            metrics.metrics.cache_read_input_tokens || 0;
          providerSpend[provider].metrics.cache_creation_input_tokens +=
            metrics.metrics.cache_creation_input_tokens || 0;
        }
      );
    });

    return Object.entries(providerSpend).map(([provider, metrics]) => ({
      provider,
      spend: metrics.metrics.spend,
      requests: metrics.metrics.api_requests,
      successful_requests: metrics.metrics.successful_requests,
      failed_requests: metrics.metrics.failed_requests,
      tokens: metrics.metrics.total_tokens,
    }));
  };

  const modelMetrics = processActivityData(userSpendData, "models");
  // const keyMetrics = processActivityData(userSpendData, "api_keys");

  return (
    <div className="p-1 w-full">
      {/* {!appId && (
        <div className="mt-4 border rounded-lg shadow-md p-4 max-w-4xl mx-auto bg-white dark:bg-gray-800">
          <PromptChatComponent />
        </div>
      )} */}
      {!appId && (
        <div className="flex flex-col gap-2 mt-2">
          <div className="flex items-center justify-between w-full">
            <div className="relative">
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                  Metrics Summary
                </span>
              </h1>
              <div className="absolute left-0 -bottom-1 h-1 w-36 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mb-4 mt-2">
            An overview of your team's recent spending activity and budget
            performance Metrics.
          </p>
        </div>
      )}

      <TabGroup defaultValue="1">
        <TabPanels>
          <TabPanel>
            {!appId && (
              <DateRangePicker
                dateValue={dateValue}
                setDateValue={setDateValue}
                from={"dashboard"}
              />
            )}
            <TabGroup defaultValue="1" className="mt-2">
              <TabList variant="solid" className="mt-0">
                <Tab>Cost</Tab>
                <Tab>Model Activity</Tab>
                <Tab>Evaluation Metrics</Tab>
              </TabList>
              <TabPanels>
                <TabPanel>
                  <Grid numItems={2} className="gap-2 w-full">
                    <Col numColSpan={2}>
                      <TotalSpendCard
                        totalSpend={totalSpend}
                        accessToken={accessToken}
                        userID={userID}
                        userRole={userRole}
                        userMaxBudget={null}
                        selectedTeam={null}
                        selectedDate={dateValue}
                        metricsLoading={metricsLoading}
                        agentFlow={agentFlow}
                      />
                    </Col>

                    <Col numColSpan={2}>
                      <UseageMetrics
                        userSpendData={userSpendData}
                        totalSpend={totalSpend}
                      />
                    </Col>

                    <Col numColSpan={2}>
                      <DailySpendCard userSpendData={userSpendData} />
                    </Col>
                    <Col numColSpan={1}>
                      <TopAgentsChart
                        userSpendData={userSpendData}
                        appId={appId}
                      />
                    </Col>

                    <Col numColSpan={1}>
                      <TopModelCard getTopModels={getTopModels} />
                    </Col>
                    <Col numColSpan={2}>
                      <TopProviderCard getProviderSpend={getProviderSpend} />
                    </Col>
                  </Grid>
                </TabPanel>

                <TabPanel>
                  <ActivityMetrics modelMetrics={modelMetrics} />
                </TabPanel>

                <TabPanel>
                  <EvaluationMetrics />
                </TabPanel>
              </TabPanels>
            </TabGroup>
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};
export default Dashboard;
