import { Collapse } from "antd";
import MetricCard from "../../components/dashboard/MetricCard";
import MetricCardNew from "../../components/dashboard/MetricCardNew";
import {
  colorVariants,
  iconVariants,
} from "../../components/dashboard/VariantsCardData";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../components/ui/Card";
import { CircleEqualIcon, FileText } from "lucide-react";
import { Title } from "@tremor/react";

const QualityReliability = ({ metrics }: any) => {
  const qualityReliabilityMetrics: any = [];
  const qualityReliabilityDemoMetrics = [
    {
      label: "Response Consistency",
      value: metrics["Response Consistency"],
      description:
        "How consistently the agent provides similar responses to similar queries.",
    },
    {
      label: "Error Rate",
      value: metrics["Error Rate"],
      description: "Frequency of errors encountered during agent operation.",
    },
    {
      label: "Uptime & Availability",
      value: metrics["Uptime & Availability"],
      description: "Percentage of time the agent is operational and available.",
    },
    {
      label: "Automated Test Pass Rate",
      value: metrics["Automated Test Pass Rate"],
      description: "Proportion of automated tests passed by the agent.",
    },
    {
      label: "Drift Detection Rate",
      value: metrics["Drift Detection Rate"],
      description: "Rate at which data or model drift is detected.",
    },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <CircleEqualIcon className="h-5 w-5 mr-2 text-slate-950" />
            Quality and Reliability
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {qualityReliabilityMetrics.map((metric: any, index: number) => {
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
                  {qualityReliabilityDemoMetrics.map((metric) => (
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

export default QualityReliability;
