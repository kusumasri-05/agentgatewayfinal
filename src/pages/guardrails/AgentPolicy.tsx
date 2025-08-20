import { useEffect, useRef, useState } from "react";
import AppliedValidators from "./AppliedValidators";
import GuardrailsHub, { Validator } from "./GuardrailsHub";
import { get, post } from "../../api/io";
import { useAgent } from "../../context/AgentsContext";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@tremor/react";
// import SuccessCountChart from "./SuccessCountChart";

const AgentPolicy = ({ agentId, agentName, dateValue }: { agentId: string; agentName: string; dateValue?: any; }) => {
  const [allValidators, setAllValidators] = useState<any[]>([]);
  const validatorListRef = useRef<any>(null);
  const { tenant_id } = useAgent();

  const fetchListOfValidators = async (agentId: any) => {
    try {
      const response = await get(
        "guardrails",
        `/tenants/${tenant_id}/agents/${agentId}/pending-guardrail-policies`
      );
      if (response.error) {
        console.error("Error fetching list of validators:", response.error);
        return;
      }
      setAllValidators(response);
    } catch (error) {
      console.error("Error fetching list of validators:", error);
    }
  };

  useEffect(() => {
    if (agentId) {
      fetchListOfValidators(agentId);
    }
  }, [agentId]);

  const addValidators = async (selectedValidators: Validator[]) => {
    if (!agentId) {
      console.error("No agentId provided");
      return;
    }

    try {
      const payload = {
        ...selectedValidators[0],
      };

      const response = await post(
        "guardrails",
        `/tenants/${tenant_id}/agents/${agentId}/policies?policy_id=${selectedValidators[0].id}`,
        payload
      );

      if (!response.error) {
        validatorListRef.current?.refresh();
      }
    } catch (error) {
      console.error("Error adding validators:", error);
    }
  };

  const handleAddValidators = async (selectedValidators: any[]) => {
    await addValidators(selectedValidators);
    fetchListOfValidators(agentId);
  };

  if (!agentId) {
    return (
      <div className="flex flex-col m-4">
        <div className="text-center py-8">
          <p className="text-gray-500">Loading agent...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col m-1 h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
              Guardrail Policies
            </span>
          </h1>
          <p className="text-gray-500 mt-1">
            Manage and monitor your guardrails policies for the agent.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
            {agentName}
          </span>
        </div>
      </div>

      <TabGroup defaultValue={1}>
        <TabList variant="solid" className="mb-2 p-2">
          <Tab value={1}>Configured Policies</Tab>
          <Tab value={2}>Configure New Policy</Tab>
          {/* <Tab value={3}>📈 Show Chart</Tab> */}
        </TabList>
        <TabPanels>
          <TabPanel defaultValue={1} className="mt-4">
            <AppliedValidators
              agentFlow={true}
              agentId={agentId}
              tenant_id={tenant_id}
              ref={validatorListRef}
              dateValue={dateValue || ""}
              fetchListOfValidators={fetchListOfValidators}
            />
          </TabPanel>

          <TabPanel defaultValue={2} className="mt-4">
            <GuardrailsHub
              allValidators={allValidators}
              onAddValidators={handleAddValidators}
            />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};

export default AgentPolicy;
