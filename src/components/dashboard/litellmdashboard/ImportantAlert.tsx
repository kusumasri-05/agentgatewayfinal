import { Card, Text } from "@tremor/react";
import { Bell } from "lucide-react";
import { useEffect } from "react";

const ImportantAlertsCard: React.FC = () => {
  useEffect(() => {}, []);
  return (
    <Card className="flex flex-col p-6 rounded-xl shadow-md border-t-4 border-red-500 bg-white dark:bg-gray-800 w-[400px] min-h-[220px] transition-transform duration-300 ease-in-out hover:scale-[1.03] hover:shadow-lg">
      <div className="flex items-center gap-2 mb-2">
        <Bell className="h-6 w-6 text-red-500 dark:text-red-400" />
        <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Important Alerts
        </Text>
      </div>
      <div className="flex flex-col gap-2">
        {/* Replace these with dynamic alerts */}
        <div className="flex flex-1 items-center justify-center min-h-[120px]">
          <Text className="text-base font-bold text-gray-900 dark:text-white text-center w-full">
            No critical alerts.
          </Text>
        </div>
        {/* Example for multiple alerts:
        <Text className="text-sm text-gray-800 dark:text-gray-200">Alert 1: ...</Text>
        <Text className="text-sm text-gray-800 dark:text-gray-200">Alert 2: ...</Text>
        ... up to 5 */}
      </div>
    </Card>
  );
};

export default ImportantAlertsCard;
