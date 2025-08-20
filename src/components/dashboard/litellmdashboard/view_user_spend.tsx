import React, { useEffect, useState } from "react";

import { Card, Text } from "@tremor/react";
import {
  BarChart2Icon,
  DollarSign,
  Loader,
  Loader2,
  Loader2Icon,
  LoaderIcon,
} from "lucide-react";
import { FaSpinner } from "react-icons/fa";

// Define the props type
interface UserSpendData {
  spend: number; // Adjust the type accordingly based on your data
  max_budget?: number | null; // Optional property with a default of null
  // Add other properties if needed
}
interface ViewUserSpendProps {
  userID?: string | null;
  userRole?: string | null;
  accessToken?: string | null;
  userSpend?: number | null;
  userMaxBudget?: number | null;
  selectedTeam?: any | null;
  setMetricsLoading?: () => boolean;
  metricsLoading?: boolean;
}
const ViewUserSpend: React.FC<ViewUserSpendProps> = ({
  userID,
  userRole,
  accessToken,
  userSpend,
  userMaxBudget,
  selectedTeam,
  metricsLoading,
}) => {
  console.log(`userSpend: ${userSpend}`);
  let [spend, setSpend] = useState(userSpend !== null ? userSpend : 0.0);
  const [maxBudget, setMaxBudget] = useState(
    selectedTeam ? selectedTeam.max_budget : null
  );
  useEffect(() => {
    if (selectedTeam) {
      if (selectedTeam.team_alias === "Default Team") {
        setMaxBudget(userMaxBudget);
      } else {
        let setMaxBudgetFlag = false;
        if (selectedTeam.team_memberships) {
          /**
               * What 'team_memberships' looks like:
               * "team_memberships": [
               *  {
               *      "user_id": "2c315de3-e7ce-4269-b73e-b039a06187b1",
               *      "team_id": "test-team_515e6f42-ded2-4f0d-8919-0a1f43c5a45f",
               *      "budget_id": "0880769f-716a-4149-ab19-7f7651ad4db5",
               *      "litellm_budget_table": {
                  "soft_budget": null,
                  "max_budget": 20.0,
                  "max_parallel_requests": null,
                  "tpm_limit": null,
                  "rpm_limit": null,
                  "model_max_budget": null,
                  "budget_duration": null
              }
               */
          for (const member of selectedTeam.team_memberships) {
            if (
              member.user_id === userID &&
              "max_budget" in member.litellm_budget_table &&
              member.litellm_budget_table.max_budget !== null
            ) {
              setMaxBudget(member.litellm_budget_table.max_budget);
              setMaxBudgetFlag = true;
            }
          }
        }
        if (!setMaxBudgetFlag) {
          setMaxBudget(selectedTeam.max_budget);
        }
      }
    }
  }, [selectedTeam, userMaxBudget]);
  const [userModels, setUserModels] = useState([]);
  useEffect(() => {
    const fetchData = async () => {
      if (!accessToken || !userID || !userRole) {
        return;
      }
    };
    // const fetchUserModels = async () => {
    //   try {
    //     if (userID === null || userRole === null) {
    //       return;
    //     }

    //     if (accessToken !== null) {
    //       const model_available = await modelAvailableCall(
    //         accessToken,
    //         userID,
    //         userRole
    //       );
    //       let available_model_names = model_available["data"].map(
    //         (element: { id: string }) => element.id
    //       );
    //       console.log("available_model_names:", available_model_names);
    //       setUserModels(available_model_names);
    //     }
    //   } catch (error) {
    //     console.error("Error fetching user models:", error);
    //   }
    // };

    // fetchUserModels();
    fetchData();
  }, [userRole, accessToken, userID]);

  useEffect(() => {
    if (userSpend !== null) {
      setSpend(userSpend);
    }
  }, [userSpend]);

  // logic to decide what models to display
  let modelsToDisplay = [];
  if (selectedTeam && selectedTeam.models) {
    modelsToDisplay = selectedTeam.models;
  }

  // check if "all-proxy-models" is in modelsToDisplay
  if (modelsToDisplay && modelsToDisplay.includes("all-proxy-models")) {
    console.log("user models:", userModels);
    modelsToDisplay = userModels;
  } else if (modelsToDisplay && modelsToDisplay.includes("all-team-models")) {
    modelsToDisplay = selectedTeam.models;
  } else if (modelsToDisplay && modelsToDisplay.length === 0) {
    modelsToDisplay = userModels;
  }

  const displayMaxBudget =
    maxBudget !== null ? `$${maxBudget} limit` : "No limit";

  const roundedSpend = spend !== undefined ? spend.toFixed(4) : null;

  // console.log(`spend in view user spend: ${spend}`);
  return (
    <div className="flex gap-8">
      {/* Total Spend Card */}
      <Card className="flex items-center gap-4 p-6 rounded-xl shadow-md border-t-4 border-blue-500 bg-white dark:bg-gray-800 w-[260px] transition-transform duration-300 ease-in-out hover:scale-[1.03] hover:shadow-lg">
        <DollarSign className="h-10 w-10 text-blue-500 dark:text-blue-400" />
        <div>
          <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Total Spend
          </Text>
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            {metricsLoading ? <Loader /> : roundedSpend}
          </Text>
        </div>
      </Card>

      {/* Max Budget Card */}
      <Card className="flex items-center gap-4 p-6 rounded-xl shadow-md border-t-4 border-green-500 bg-white dark:bg-gray-800 w-[280px] transition-transform duration-300 ease-in-out hover:scale-[1.03] hover:shadow-lg">
        <BarChart2Icon className="h-10 w-10 text-green-500 dark:text-green-400" />
        <div>
          <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Max Budget
          </Text>
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            {metricsLoading ? <Loader /> : displayMaxBudget}
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default ViewUserSpend;
