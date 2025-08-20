import {
  colorVariants,
  iconVariants,
} from "../../components/dashboard/VariantsCardData";
import MetricCardNew from "../../components/dashboard/MetricCardNew";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { BarChart } from "lucide-react";
import { Collapse } from "antd";
import { Title } from "@tremor/react";

const LLMPerformance = ({ metrics }: any) => {
  const round = (value: number, decimals: number) => {
    return Number(Math.round(Number(value + "e" + decimals)) + "e-" + decimals);
  };

  const llmPerformanceMetrics = [
    {
      label: "Model Latency",
      value: `${round(metrics.average_latency_per_query / 1000, 3)} s`,
      description: "Average time taken by the model to respond to a query.",
    },
    {
      label: "Model Cost per Token / per Task",
      value: `$ ${round(metrics.average_cost_per_query, 6)}`,
      description: "Average cost incurred per token or per task processed by the model.",
    },
  ];

  const llmPerformanceDemoMetrics = [
    {
      label: "Response Accuracy",
      value: metrics["Response Accuracy"],
      description: "Accuracy of the model's responses to user queries.",
    },
    {
      label: "Hallucination Rate",
      value: metrics["Hallucination Rate"],
      description: "Frequency at which the model generates incorrect or fabricated information.",
    },
    {
      label: "Prompt Utilization Efficiency",
      value: metrics["Prompt Utilization Efficiency"],
      description: "Effectiveness of the model in utilizing the provided prompt.",
    },
    {
      label: "Completion Reuse Rate",
      value: metrics["Completion Reuse Rate"],
      description: "Rate at which previous completions are reused by the model.",
    },
    {
      label: "Few-shot Effectiveness",
      value: metrics["Few-shot Effectiveness"],
      description: "Effectiveness of the model in few-shot learning scenarios.",
    },
  ];
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <BarChart className="h-5 w-5 mr-2 text-slate-950" />
            LLM Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {llmPerformanceMetrics.map((metric: any, index) => {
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
                  {llmPerformanceDemoMetrics.map((metric) => (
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
          </div>
        </CardContent>
      </Card>
    </>
  );
};
export default LLMPerformance;
