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
import { FileText } from "lucide-react";
import { Title } from "@tremor/react";
const EnterpriseUseage = ({ metrics }: any) => {
  const enterpriseUsageMetrics = [
    {
      label: "Query Volume Trends",
      value: metrics.total_requests,
      description: "Tracks the trend of query volumes over time.",
    },
  ];

  const enterpriseUsageDemoMetrics = [
    {
      label: "Active Users per Agent",
      value:
        metrics["Active Users per Agent"] ||
        metrics?.app_metrics?.reduce(
          (a: any, b: any) => a + (b?.unique_users?.length || 0),
          0
        ),
      description: "Number of unique users actively using each agent.",
    },
    {
      label: "Agent Usage per Department",
      value: metrics["Agent Usage per Department"],
      description: "Breakdown of agent usage statistics by department.",
    },
    {
      label: "Agent Retention Rate",
      value: metrics["Agent Retention Rate"],
      description:
        "Percentage of users who continue to use the agent over time.",
    },
    {
      label: "Top 10 Queried Topics/Functions",
      value: metrics["Top 10 Queried Topics/Functions"],
      description: "Most frequently queried topics or functions by users.",
    },
    {
      label: "Agent Distribution Map",
      value: metrics["Agent Distribution Map"],
      description: "Geographical distribution of agents.",
    },
  ];
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2 text-slate-950" />
            Enterprise Usage and Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {enterpriseUsageMetrics.map((metric: any, index) => {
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
                  {enterpriseUsageDemoMetrics.map((metric) => (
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

export default EnterpriseUseage;
