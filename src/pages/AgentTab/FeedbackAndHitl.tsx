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

const FeedbackAndHitl = ({ metrics }: any) => {
  const feedbackAndHitlMetrics: any = [];
  const feedbackAndHitlDemoMetrics = [
    {
      label: "User Satisfaction Score",
      value: metrics["User Satisfaction Score"],
      description: "Overall satisfaction rating provided by users.",
    },
    {
      label: "Feedback-to-Action Rate",
      value: metrics["Feedback-to-Action Rate"],
      description: "Percentage of user feedback that results in actionable changes.",
    },
    {
      label: "Correction Rate by Human Reviewers",
      value: metrics["Correction Rate by Human Reviewers"],
      description: "Rate at which human reviewers correct agent responses.",
    },
    {
      label: "Approval Lag",
      value: metrics["Approval Lag"],
      description: "Average time taken for human approval of agent actions.",
    },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2 text-slate-950" />
            Feedback and HITL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {feedbackAndHitlMetrics.map((metric: any, index: number) => {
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
                  {feedbackAndHitlDemoMetrics.map((metric) => (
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

export default FeedbackAndHitl;
