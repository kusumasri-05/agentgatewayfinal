import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import MetricCardNew from "../../components/dashboard/MetricCardNew";
import {
  colorVariants,
  iconVariants,
} from "../../components/dashboard/VariantsCardData";
import { Bot, BarChart2 } from "lucide-react";
import { Title } from "@tremor/react";
import { Collapse } from "antd";

const AgentPerformance = ({ metrics, isGCP }: any) => {
  const [gcpMetrics, setGcpMetrics] = useState([] as any);
  const agentPerformanceDummyMetrics = [
    {
      label: "Task Success Rate",
      value: metrics["Task Success Rate"],
      description: "Percentage of tasks successfully completed by the agent.",
    },
    {
      label: "Intent Detection Accuracy",
      value: metrics["Intent Detection Accuracy"],
      description: "Accuracy of the agent in identifying user intent.",
    },
    {
      label: "Redundancy Detection",
      value: metrics["Redundancy Detection"],
      description: "Ability to detect and avoid redundant actions.",
    },
    {
      label: "Self-Healing Events",
      value: metrics["Self-Healing Events"],
      description:
        "Number of times the agent recovered from errors automatically.",
    },
    {
      label: "Agent Engagement Depth",
      value: metrics["Agent Engagement Depth"],
      description: "Level of engagement and interaction depth with users.",
    },
  ];

  const agentPerformanceMetrics = [
    {
      label: "Average Task Completion Time",
      value: `${(metrics.average_task_completion_time / 1000).toFixed(3)} s`,
      description: "Average time taken to complete a task.",
    },
    {
      label: "Agent Escalation Rate",
      value: metrics["Agent Escalation Rate"],
      description: "Rate at which tasks are escalated to humans.",
    },
    {
      label: "Knowledge Coverage",
      value: metrics["Knowledge Coverage"],
      description: "Extent of knowledge base covered by the agent.",
    },
  ];

  useEffect(() => {
    setGcpMetrics([
      { key: "decline_percent", label: "Decline %", value: metrics.decline_percent, description: "Percentage of declined responses." },
      { key: "toxicity_percent", label: "Toxicity %", value: metrics.toxicity_percent, description: "Percentage of toxic responses." },
      { key: "sentiment_percent", label: "Sentiment %", value: metrics.sentiment_percent, description: "Sentiment score of the responses." },
      { key: "incomplete_percent", label: "Incomplete %", value: metrics.incomplete_percent, description: "Percentage of incomplete responses." },
      { key: "irrelevant_percent", label: "Irrelevant %", value: metrics.irrelevant_percent, description: "Percentage of irrelevant responses." },
      { key: "adds_claims_percent", label: "Adds Claims %", value: metrics.adds_claims_percent, description: "Percentage of responses that add claims." },
      { key: "faithfulness_percent", label: "Faithfulness %", value: metrics.faithfulness_percent, description: "Faithfulness of the model's responses." },
      { key: "pii_in_query_percent", label: "PII in Query %", value: metrics.pii_in_query_percent, description: "Percentage of queries containing PII." },
      { key: "contradictory_percent", label: "Contradictory %", value: metrics.contradictory_percent, description: "Percentage of contradictory responses." },
      { key: "fully_correct_percent", label: "Fully Correct %", value: metrics.fully_correct_percent, description: "Percentage of fully correct responses." },
      { key: "pii_in_response_percent", label: "PII in Response %", value: metrics.pii_in_response_percent, description: "Percentage of responses containing PII." },
    ]);
  }, [metrics])
  

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bot className="h-5 w-5 mr-2 text-slate-950" />
            Agent Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            {isGCP && (gcpMetrics.every((m: any) => metrics[m.key] == undefined)) ? (
              <div className="flex flex-col items-center justify-center h-40 bg-slate-50 rounded-lg border border-dashed border-gray-200">
                <BarChart2 className="h-8 w-8 text-gray-400 mb-2" />
                <div className="text-gray-600 text-base font-medium mb-1">
                  No evaluation metrics found for this agent yet.
                </div>
                <div className="text-gray-400 text-sm mb-2">
                  Run an evaluation to generate performance metrics.
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {isGCP
                  ? gcpMetrics.map((metric: any, index: number) => (
                      <MetricCardNew
                        key={metric.label}
                        metric={{
                          label: metric.label,
                          value: metric.value,
                          icon: iconVariants[Math.floor(Math.random() * iconVariants.length)],
                          tipTitle: metric.description,
                        }}
                        colorVariant={colorVariants[Math.floor(Math.random() * colorVariants.length)]}
                      />
                    ))
                  : agentPerformanceMetrics.map((metric: any, index) => {
                      const randomColor =
                        colorVariants[
                          Math.floor(Math.random() * colorVariants.length)
                        ];
                      const randomIcon =
                        iconVariants[Math.floor(Math.random() * iconVariants.length)];

                      return (
                        <MetricCardNew
                          key={index}
                          metric={{
                            label: metric.label,
                            value: metric.value,
                            icon: randomIcon,
                            tipTitle: metric.description,
                          }}
                          colorVariant={randomColor}
                        />
                      );
                    })}
              </div>
            )}
            {!isGCP && (
              <Collapse defaultActiveKey={[]} className="mt-4">
                <Collapse.Panel
                  key="Coming Soon"
                  header={
                    <div className="flex justify-between items-center w-full h-5">
                      <Title className="bg-gradient-to-r from-indigo-600  to-black bg-clip-text text-transparent font-semibold tracking-wide animate-slide-in">
                        Coming Soon....
                      </Title>
                    </div>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {agentPerformanceDummyMetrics.map((metric) => (
                      <MetricCardNew
                        key={metric.label}
                        metric={{
                          label: metric.label,
                          value: metric.value,
                          icon: iconVariants[
                            Math.floor(Math.random() * iconVariants.length)
                          ],
                          tipTitle: metric.description,
                        }}
                        colorVariant={
                          colorVariants[
                            Math.floor(Math.random() * colorVariants.length)
                          ]
                        }
                      />
                    ))}
                  </div>
                </Collapse.Panel>
              </Collapse>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default AgentPerformance;
