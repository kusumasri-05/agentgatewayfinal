import { Card, Text } from "@tremor/react";
import React from "react";
import ViewUserSpend from "./view_user_spend";
import { Bell } from "lucide-react"; // or any alert icon you prefer
import ImportantAlertsCard from "./ImportantAlert";

interface TotalSpendCard {
  userID?: string | null;
  userRole?: string | null;
  accessToken?: string | null;
  userSpend?: number | null;
  userMaxBudget?: number | null;
  selectedTeam?: any | null;
  totalSpend?: any | null;
  selectedDate?: any | null;
  metricsLoading?: boolean;
  agentFlow?: boolean;
}

const TotalSpendCard: React.FC<TotalSpendCard> = ({
  userID,
  userRole,
  accessToken,
  totalSpend,
  userMaxBudget,
  selectedTeam,
  selectedDate,
  metricsLoading,
  agentFlow = false,
}) => {
  console.log("agentFlow", agentFlow);
  return (
    <>
      <Card className="rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2 flex flex-col">
        <Text className="dark:text-dark-tremor-content mb-4 text-lg text-black font-semibold">
          <span className="mr-2">Project Spend :</span>
          {new Date(selectedDate?.from).toLocaleString("default", {
            month: "long",
          })}
          {new Date(selectedDate?.from).getDate()} -
          {new Date(selectedDate?.to).toLocaleString("default", {
            month: "long",
          })}
          {new Date(selectedDate?.to).getDate()}
        </Text>
        <div className="flex justify-between items-center mx-auto gap-x-8 w-full">
          <div className="flex-1 bg-cyan-50 dark:bg-cyan-900 min-h-[220px] flex items-center justify-center">
            <ViewUserSpend
              userID={userID}
              userRole={userRole}
              accessToken={accessToken}
              userSpend={totalSpend}
              selectedTeam={selectedTeam}
              userMaxBudget={userMaxBudget}
              metricsLoading={metricsLoading}
            />
          </div>
          {!agentFlow && (
            <div className="flex-shrink-0 flex items-center">
              <ImportantAlertsCard />
            </div>
          )}
        </div>
      </Card>
    </>
  );
};

export default TotalSpendCard;
