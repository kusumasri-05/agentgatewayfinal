import { useEffect, useRef, useState } from "react";
import AppliedValidators from "./AppliedValidators";
import GuardrailsHub from "./GuardrailsHub";
import { get, post } from "../../api/io";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@tremor/react";
import { useAgent } from "../../context/AgentsContext";

const GlobalPolicy = () => {
  const [allValidators, setAllValidators] = useState<any[]>([]);
  const { tenant_id } = useAgent();
  const validatorListRef = useRef<any>(null);

  const fetchListOfValidators = async () => {
    try {
      const response = await get(
        "guardrails",
        `/tenants/${tenant_id}/pending-guardrail-policies`
      );

      if (response.error) {
        console.error("Error fetching list of validators:", response.error);
        return;
      }
      setAllValidators(response);
    } catch (error) {
      console.error("Error fetching list of validators:", error);
      throw error;
    }
  };

  const addValidators = async (selectedValidators: any[]) => {
    try {
      const payload = {
        ...selectedValidators[0],
      };

      const response = await post(
        "guardrails",
        `/tenants/${tenant_id}/policies?policy_id=${selectedValidators[0].id}`,
        payload
      );

      if (!response.error) {
        validatorListRef.current?.refresh();
      }
    } catch (error) {
      console.error("Error fetching list of validators:", error);
      throw error;
    }
  };

  useEffect(() => {
    fetchListOfValidators();
  }, []);

  const handleAddValidators = async (selectedValidators: any[]) => {
    await addValidators(selectedValidators);
    fetchListOfValidators();
  };

  return (
    <div className=" flex flex-col m-2">
      {/* Header  */}
      <div className="flex justify-between items-center ml-0 mb-4">
        <div>
          <div className="relative">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Global Policy
              </span>
            </h1>
            <div className="absolute left-0 bottom-0 h-1 w-24 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
          </div>
          {/* <h1 className="font-bold text-gray-900">Agents</h1> */}
          <p className="text-gray-500 mt-1">
            Manage and monitor your guardrail policies
          </p>
        </div>
      </div>

      <TabGroup defaultValue={1}>
        <TabList variant="solid" className="mb-2 p-2">
          <Tab value={1}>Configured Policies</Tab>
          <Tab value={2}>Configure New Policy</Tab>
        </TabList>

        <TabPanels>
          <TabPanel defaultValue={1} className="mt-4 ">
            <AppliedValidators
              tenant_id={tenant_id}
              agentFlow={false}
              agentId={""}
              ref={validatorListRef}
              fetchListOfValidators={fetchListOfValidators}
            />
          </TabPanel>

          <TabPanel defaultValue={2} className="mt-4">
            <GuardrailsHub
              allValidators={allValidators}
              // setAllValidators={setAllValidators}
              onAddValidators={handleAddValidators}
            />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};

export default GlobalPolicy;
