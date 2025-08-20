import { useEffect, useState } from "react";
import {
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
} from "@tremor/react";

// import { useAgent } from "../../context/AgentsContext";
import ListOfPoliciesTab from "./ListOfAllPolicies";
import { Edit2Icon, Trash2Icon } from "lucide-react";



//  AppliedGatewayPolicies Component (inline)
const AppliedGatewayPolicies = ({
  policies,

}: {
  policies: any[];
}) => {
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="tremor-Card-root relative w-full text-left ring-1 ring-tremor-ring dark:ring-dark-tremor-ring dark:shadow-dark-tremor-card dark:border-dark-tremor-brand rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2 h-full mb-4">
        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-1">
          <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
            Configured Policies
          </span>
        </h2>
        <p className="text-gray-500 mb-5">
          Manage or remove rules from your guardrails.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {policies.map((policy) => (
            <div
              key={policy.id}
              className="relative bg-white dark:bg-zinc-950 rounded-xl p-5 shadow-md transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg cursor-pointer border border-zinc-200 dark:border-zinc-800"
              onMouseEnter={() => setHoveredCardId(policy.id)}
              onMouseLeave={() => setHoveredCardId(null)}
              style={{ minHeight: 180, paddingBottom: 60 }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-md font-semibold text-zinc-800 dark:text-zinc-100">
                    {policy.name}
                  </h2>
                  {policy.categoryName && (
                    <span className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">
                      {policy.categoryName}
                    </span>
                  )}

                </div>
                <span className="absolute right-4 top-4 items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset bg-emerald-100 text-emerald-700 ring-emerald-600/20">
                  Active
                </span>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                {policy.description.length > 80
                  ? `${policy.description.slice(0, 90)}...`
                  : policy.description}
              </p>

              <div
                className={`flex justify-center items-center gap-4 w-full absolute left-0 px-5 transition-all duration-300 ease-in-out ${hoveredCardId === policy.id
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-4 pointer-events-none"
                  }`}
                style={{ bottom: 20 }}
              >
                <button
                  onClick={() => {
                    setSelectedPolicy(policy);
                    setIsModalOpen(true);
                  }}
                  className="tremor-Button-root shrink-0 inline-flex font-medium outline-none rounded-tremor-default border shadow-tremor-input dark:shadow-dark-tremor-input px-4 py-2 text-sm bg-tremor-brand dark:bg-dark-tremor-brand border-tremor-brand dark:border-dark-tremor-brand text-tremor-brand-inverted dark:text-dark-tremor-brand-inverted hover:bg-tremor-brand-emphasis dark:hover:bg-dark-tremor-brand-emphasis hover:border-tremor-brand-emphasis dark:hover:border-dark-tremor-brand-emphasis"
                >
                  View
                </button>
                <button className="tremor-Button-root shrink-0 inline-flex font-medium outline-none rounded-tremor-default border shadow-tremor-input dark:shadow-dark-tremor-input px-4 py-2 text-sm bg-tremor-brand dark:bg-dark-tremor-brand border-tremor-brand dark:border-dark-tremor-brand text-tremor-brand-inverted dark:text-dark-tremor-brand-inverted hover:bg-tremor-brand-emphasis dark:hover:bg-dark-tremor-brand-emphasis hover:border-tremor-brand-emphasis dark:hover:border-dark-tremor-brand-emphasis">
                  <Edit2Icon size={16} /> Edit
                </button>
                <button className="tremor-Button-root shrink-0 inline-flex font-medium outline-none rounded-tremor-default border shadow-tremor-input dark:shadow-dark-tremor-input px-4 py-2 text-sm bg-tremor-brand dark:bg-dark-tremor-brand border-tremor-brand dark:border-dark-tremor-brand text-tremor-brand-inverted dark:text-dark-tremor-brand-inverted hover:bg-tremor-brand-emphasis dark:hover:bg-dark-tremor-brand-emphasis hover:border-tremor-brand-emphasis dark:hover:border-dark-tremor-brand-emphasis">
                  <Trash2Icon size={16} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && selectedPolicy && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 w-full max-w-2xl shadow-lg relative">
            <h2 className="text-lg font-semibold mb-2 text-zinc-800 dark:text-white">
              {selectedPolicy.name}
            </h2>
            <pre className="text-sm bg-zinc-100 dark:bg-zinc-800 p-4 rounded text-zinc-700 dark:text-zinc-200 overflow-auto max-h-[400px]">
              {selectedPolicy.policy_text || "No policy text available."}
            </pre>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedPolicy(null);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

//CustomGatewayPolicyForm Component (inline)
const CustomGatewayPolicyForm = ({
  onAddPolicy,
}: {
  onAddPolicy: (policy: any) => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    if (!name || !description) return;

    const newPolicy = {
      id: `policy-${Date.now()}`,
      name,
      description,
      created_at: new Date().toISOString().split("T")[0],
    };

    onAddPolicy(newPolicy);
    setName("");
    setDescription("");
  };

  return (
    <div className="tremor-Card-root relative w-full text-left ring-1 ring-tremor-ring dark:ring-dark-tremor-ring dark:shadow-dark-tremor-card dark:border-dark-tremor-brand rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2 h-full mb-4">
      <div className="bg-white dark:bg-gray-900 p-4 rounded shadow space-y-4 max-w-md">
        <input
          type="text"
          placeholder="Policy Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <textarea
          placeholder="Policy Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          Add Policy
        </button>
      </div>
    </div>
  );
};

// ✅ Main Component
const AgentGatewayPolicies = () => {
  const [defaultPolicies, setDefaultPolicies] = useState<any[]>([]);
  const [allPolicies, setAllPolicies] = useState<any[]>([]);
  const [allPolicyCategories, setAllPolicyCategories] = useState<any[]>([]);
  // const { tenant_id } = useAgent();
  const [tenantId, setTenantId] = useState<string | null>(null);
  // const policyListRef = useRef<any>(null);
  const [activeTab, setActiveTab] = useState(0); // 0: Configured, 1: List
  const [isLoading, setIsLoading] = useState(false);

  const fetchTenantPolicies = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `http://192.168.108.192:8001/agent-gateway/v1/tenants/${tenantId}/policies`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDefaultPolicies(data);
    } catch (error) {
      console.error("Error fetching configured policies:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllPolicies = async () => {
    try {
      const response = await fetch(
        "http://192.168.108.192:8001/agent-gateway/v1/policies"
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAllPolicies(data);
    } catch (error) {
      console.error("Error fetching all policies:", error);
    }
  };

  const fetchPolicyCategories = async () => {
    try {
      const response = await fetch(
        "http://192.168.108.192:8001/agent-gateway/v1/policy-categories"
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAllPolicyCategories(data);
    } catch (error) {
      console.error("Error fetching all policy categories:", error);
    }
  };

  // const addCustomPolicy = async (customPolicy: any) => {
  //   try {
  //     await new Promise((res) => setTimeout(res, 300));
  //     setDefaultPolicies((prev) => [...prev, customPolicy]);
  //     policyListRef.current?.refresh?.();
  //   } catch (error) {
  //     console.error("Error adding custom gateway policy:", error);
  //   }
  // };


  // Fetch tenant_id from the provided URL
  useEffect(() => {
    setTenantId("115bc9db-4017-4f69-9816-6ca32660f6d5");
  }, []);

  useEffect(() => {
    if (tenantId) {
      fetchAllPolicies();
      fetchTenantPolicies();
      fetchPolicyCategories();
    }
  }, [tenantId]);

  // Listen for event to switch to Configured Policies tab
  useEffect(() => {
    const handler = () => {
      setActiveTab(0);
      // Refresh data when switching to configured policies tab
      if (tenantId) {
        fetchTenantPolicies();
        fetchAllPolicies();
      }
    };
    window.addEventListener('switchToConfiguredPolicies', handler);
    return () => window.removeEventListener('switchToConfiguredPolicies', handler);
  }, [tenantId]);

  const handleAddPolicy = async (customPolicy: any) => {
    try {
      // Refresh all data to ensure consistency
      await Promise.all([
        fetchTenantPolicies(),
        fetchAllPolicies()
      ]);
      // If the policy was enabled, it should now appear in configured policies
      if (customPolicy.enabled) {
        console.log("Policy created and enabled, refreshing configured policies...");
      }
    } catch (error) {
      console.error("Error refreshing policies after creation:", error);
    }
  };

  // const enabledPolicyIds = defaultPolicies.filter(p => p.enabled).map(p => p.policy_id);
  const enrichedPolicies = defaultPolicies
    .filter(p => p.enabled)
    .map(tp => {
      const fullPolicy = allPolicies.find(p => p.id === tp.policy_id);
      const category = allPolicyCategories.find(c => c.id === fullPolicy?.category_id);
      return {
        id: tp.policy_id,
        name: fullPolicy?.name || "Unknown Policy",
        description: fullPolicy?.description || "",
        categoryName: category?.name || "",
        policy_text: fullPolicy?.policy_text || "No policy text.",
      };
    });

  return (
    <div className="flex flex-col m-2">
      <div className="flex justify-between items-center ml-0 mb-4">
        <div>
          <div className="relative">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Agent Gateway Policies
              </span>
            </h1>
            <div className="absolute left-0 bottom-0 h-1 w-28 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
          </div>
          <p className="text-gray-500 mt-1">
            Configure and manage gateway policies for your tenant
          </p>
        </div>
      </div>

      <TabGroup index={activeTab} onIndexChange={setActiveTab}>
        <TabList variant="solid" className="mb-2 p-2">
          <Tab>Configured Policies</Tab>
          {/* <Tab>Configure New Policy</Tab> */}
          <Tab>List of Policies</Tab>
        </TabList>

        <TabPanels>
          <TabPanel className="mt-4">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-2 text-gray-600">Loading configured policies...</span>
              </div>
            ) : (
              <AppliedGatewayPolicies policies={enrichedPolicies} />
            )}
          </TabPanel>

          {/* <TabPanel className="mt-4">
            <CustomGatewayPolicyForm onAddPolicy={handleAddPolicy} />
          </TabPanel> */}

          <TabPanel className="mt-4">
            <ListOfPoliciesTab onCreatePolicy={handleAddPolicy} tenantId={tenantId || undefined} />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};

export default AgentGatewayPolicies;
