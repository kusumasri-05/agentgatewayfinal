import MetricCardNew from "../../components/dashboard/MetricCardNew";
import Button from "../../components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { FileText, Landmark } from "lucide-react";
import {
  colorVariants,
  iconVariants,
} from "../../components/dashboard/VariantsCardData";
import { Collapse } from "antd";
import { Title } from "@tremor/react";
const CostAndResource = ({ metrics }: any) => {
  const costAndResourceMetrics = [
    {
      label: "Tokens per Query",
      value: metrics?.average_tokens_per_query?.toFixed(3),
      description: "Average number of tokens processed per query.",
    },
  ];

  const costAndResourceDemoMetrics = [
    {
      label: "Inference Cost per Department",
      value: metrics["Inference Cost per Department"],
      description: "Total cost incurred for inference operations, broken down by department.",
    },
    {
      label: "Monthly API Spend per Agent",
      value: metrics["Monthly API Spend per Agent"],
      description: "Monthly API expenditure for each agent.",
    },
    {
      label: "Agent Maintenance Effort",
      value: metrics["Agent Maintenance Effort"],
      description: "Time required to maintain each agent.",
    },
    {
      label: "Compute Time per Agent Action",
      value: metrics["Compute Time per Agent Action"],
      description: "Average compute time taken for each agent action.",
    },
  ];
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <Landmark className="h-5 w-5 mr-2 text-slate-950" />
            Cost and Resource Utilization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {costAndResourceMetrics.map((metric: any, index) => {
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
                  {costAndResourceDemoMetrics.map((metric) => (
                    <MetricCardNew
                      key={metric.label}
                      metric={{
                        label: metric.label,
                        value: metric.value,
                        icon: iconVariants[
                          Math.floor(Math.random() * iconVariants.length)
                        ],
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

export default CostAndResource;
