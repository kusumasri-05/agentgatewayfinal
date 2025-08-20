import { Card, Grid, Metric, Text, Title } from "@tremor/react";
import {
  Activity,
  CheckCircle,
  DollarSign,
  MessageSquare,
  XCircle,
} from "lucide-react";
import React from "react";

const UseageMetrics = ({ userSpendData, totalSpend }) => {
  return (
    <>
      <Card>
        <Title className="text-lg font-semibold mb-6">Usage Metrics</Title>
        <Grid numItems={5} className="gap-4">
          {/* Total Requests */}
          <Card className="rounded-2xl shadow-sm border-t-4 border-blue-500 p-4 transition-transform duration-200 ease-in-out hover:scale-[1.03] hover:shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="text-blue-500" size={20} />
              <Text className="text-sm font-medium text-gray-500">
                Total Requests
              </Text>
            </div>
            <Metric className="text-2xl font-bold text-blue-600">
              {userSpendData?.metadata?.total_api_requests?.toLocaleString() ||
                0}
            </Metric>
          </Card>

          {/* Successful Requests */}
          <Card className="rounded-2xl shadow-sm border-t-4 border-green-500 p-4 transition-transform duration-200 ease-in-out hover:scale-[1.03] hover:shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="text-green-500" size={20} />
              <Text className="text-sm font-medium text-gray-500">
                Successful Requests
              </Text>
            </div>
            <Metric className="text-2xl font-bold text-green-600">
              {userSpendData?.metadata?.total_successful_requests?.toLocaleString() ||
                0}
            </Metric>
          </Card>

          {/* Failed Requests */}
          <Card className="rounded-2xl shadow-sm border-t-4 border-red-500 p-4 transition-transform duration-200 ease-in-out hover:scale-[1.03] hover:shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <XCircle className="text-red-500" size={20} />
              <Text className="text-sm font-medium text-gray-500">
                Failed Requests
              </Text>
            </div>
            <Metric className="text-2xl font-bold text-red-600">
              {userSpendData?.metadata?.total_failed_requests?.toLocaleString() ||
                0}
            </Metric>
          </Card>

          {/* Total Tokens */}
          <Card className="rounded-2xl shadow-sm border-t-4 border-yellow-500 p-4 transition-transform duration-200 ease-in-out hover:scale-[1.03] hover:shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <MessageSquare className="text-yellow-500" size={20} />
              <Text className="text-sm font-medium text-gray-500">
                Total Tokens
              </Text>
            </div>
            <Metric className="text-2xl font-bold text-yellow-600">
              {userSpendData?.metadata?.total_tokens?.toLocaleString() || 0}
            </Metric>
          </Card>

          {/* Average Cost per Request */}
          <Card className="rounded-2xl shadow-sm border-t-4 border-cyan-500 p-4 transition-transform duration-200 ease-in-out hover:scale-[1.03] hover:shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-cyan-500" size={20} />
              <Text className="text-sm font-medium text-gray-500">
                Avg. Cost / Request
              </Text>
            </div>
            <Metric className="text-2xl font-bold text-cyan-600">
              $
              {(
                (totalSpend || 0) /
                (userSpendData?.metadata?.total_api_requests || 1)
              ).toFixed(4)}
            </Metric>
          </Card>
        </Grid>
      </Card>
    </>
  );
};

export default UseageMetrics;
