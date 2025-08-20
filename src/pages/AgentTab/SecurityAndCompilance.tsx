import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../components/ui/Card";
import { FileText, ShieldCheckIcon } from "lucide-react";
import {
  colorVariants,
  iconVariants,
} from "../../components/dashboard/VariantsCardData";
import MetricCardNew from "../../components/dashboard/MetricCardNew";
import { Collapse } from "antd";
import { Title } from "@tremor/react";

const SecurityAndCompilance = ({ metrics }: any) => {
  const securityAndComplianceMetrics = [
    {
      label: "PII Detection Events",
      value: metrics["PII Detection Events"],
      description:
        "Number of times personally identifiable information was detected.",
    },
    {
      label: "Toxicity/Policy Violation Rate",
      value: metrics["Toxicity/Policy Violation Rate"],
      description:
        "Rate at which toxic content or policy violations are detected.",
    },
  ];

  const securityAndComplianceDemoMetrics = [
    {
      label: "Audit Trail Completeness",
      value: metrics["Audit Trail Completeness"],
      description:
        "Extent to which all actions are logged for auditing purposes.",
    },
    {
      label: "Access Control Breaches or Overrides",
      value: metrics["Access Control Breaches or Overrides"],
      description:
        "Number of unauthorized access attempts or overrides detected.",
    },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <ShieldCheckIcon className="h-5 w-5 mr-2 text-slate-950" />
            Security and Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {securityAndComplianceMetrics.map((metric: any, index) => {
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
                  {securityAndComplianceDemoMetrics.map((metric) => (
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

export default SecurityAndCompilance;
