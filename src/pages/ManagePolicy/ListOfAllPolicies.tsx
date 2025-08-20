import { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";

type Condition = {
  id: number;
  type: "field_match" | "rate_limit"; // NEW
  field?: string;
  subField?: string;
  finalField?: string;
  operator?: string;
  value?: string;
  limit?: number; // NEW for rate_limit
  per?: "second" | "minute" | "hour"; // NEW for rate_limit

};


type Rule = {
  id: number;
  conditions: Condition[];
};

type Policy = {
  id: string;
  name: string;
  description: string;
  policy_text: string;
  policy_scope: string;
  enabled: boolean;
};

const generateRego = (rules: Rule[]) => {
  if (rules.length === 0) return [];

  const blocks: string[] = [];

  // 🔎 Find global user.id field_match across all rules
  let globalUserId: string | null = null;
  for (const rule of rules) {
    const userMatch = rule.conditions.find(
      c =>
        c.type === "field_match" &&
        c.field === "request" &&
        c.subField === "user" &&
        c.finalField === "id"
    );
    if (userMatch) {
      globalUserId = userMatch.value;
      break;
    }
  }

  rules.forEach((rule) => {
    let block = "allow {\n";

    rule.conditions.forEach((cond) => {
      if (cond.type === "field_match") {
        let fieldPath = `input.${cond.field}`;
        if (cond.subField) fieldPath += `.${cond.subField}`;
        if (cond.finalField) fieldPath += `.${cond.finalField}`;
        const op = cond.operator === "equals" ? "==" : "contains";
        block += `  ${fieldPath} ${op} "${cond.value}"\n`;

      } else if (cond.type === "rate_limit") {
        if (globalUserId) {
          block += `  is_under_rate_limit(user_id: "${globalUserId}", ${cond.limit}, "${cond.per}")\n`;
        } else {
          block += `  is_under_rate_limit(input.request.user.id, ${cond.limit}, "${cond.per}")\n`;
        }
      }
    });

    block += "}";
    blocks.push(block);
  });

  return blocks.join("\n\n");
};


const ListOfPoliciesTab = ({
  onCreatePolicy,
  tenantId: _tenantIdProp,
}: {
  onCreatePolicy: (policy: any) => void;
  tenantId?: string;
}) => {
  // State to store tenantId fetched from API
  const [tenantId, setTenantId] = useState<string | null>(_tenantIdProp || null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [rules, setRules] = useState<Rule[]>([]);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAllPolicies = async () => {
    try {
      const res = await fetch("http://192.168.108.192:8001/agent-gateway/v1/policies");
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setPolicies(data);
    } catch (err) {
      console.error("Error fetching policies:", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("http://192.168.108.192:8001/agent-gateway/v1/policy-categories");
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  // Initialize data on component mount
  useEffect(() => {
    console.log("ListOfPoliciesTab: _tenantIdProp received:", _tenantIdProp);
    if (_tenantIdProp) {
      setTenantId(_tenantIdProp);
      console.log("ListOfPoliciesTab: tenantId set from prop:", _tenantIdProp);
    } else {
      // If you want to fetch tenantId from an API, do it here and setTenantId
      console.warn("ListOfPoliciesTab: No tenantId provided via prop. tenantId will be null.");
    }
    fetchAllPolicies();
    fetchCategories();
  }, [_tenantIdProp]);

  const handleCreate = async () => {
    if (!name || !description || !selectedCategoryId || !tenantId) {
      console.warn("handleCreate: Missing tenantId. name:", name, "description:", description, "selectedCategoryId:", selectedCategoryId, "tenantId:", tenantId);
      alert("Please fill in all required fields (including tenantId)");
      return;
    }

    setIsLoading(true);
    const policy_text = generateRego(rules);

    // Use a UUID for id (fallback to Date.now() if not available)
    const generatedId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
    const newPolicy = {
      id: generatedId,
      category_id: selectedCategoryId,
      policy_text,
      policy_scope: "tenant",
      name,
      description
    };

    try {
      // Step 1: Create the policy
      const createRes = await fetch("http://192.168.108.192:8001/agent-gateway/v1/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPolicy),
      });

      if (!createRes.ok) {
        const errorData = await createRes.text();
        throw new Error(`Failed to create policy: ${createRes.status} - ${errorData}`);
      }

      const createdPolicy = await createRes.json();
      const realPolicyId = createdPolicy.id || newPolicy.id;

      // Step 2: Always add to tenant policies (enabled or disabled)
      if (tenantId) {
        const tenantPolicyPayload = { policy_id: realPolicyId, enabled: true };
        const tenantPolicyUrl = `http://192.168.108.192:8001/agent-gateway/v1/tenants/${tenantId}/policies`;
        console.log("Posting to tenant policies endpoint:", tenantPolicyUrl, "Payload:", tenantPolicyPayload);
        try {
          const tenantRes = await fetch(
            tenantPolicyUrl,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(tenantPolicyPayload),
            }
          );
          if (!tenantRes.ok) {
            const errorData = await tenantRes.text();
            console.warn(`Warning: Failed to add policy for tenant: ${tenantRes.status} - ${errorData}`);
            alert(`Failed to assign policy to tenant: ${tenantRes.status} - ${errorData}`);
          } else {
            const resp = await tenantRes.json().catch(() => ({}));
            console.log("Tenant policy POST success:", resp);
            alert("Policy assigned to tenant successfully!");
          }
        } catch (err) {
          console.error("Network error posting to tenant policies endpoint:", err);
          alert("Network error posting to tenant policies endpoint. See console for details.");
        }
      }

      // Step 3: Update local state and notify parent
      const finalPolicy = { ...newPolicy, id: realPolicyId };
      onCreatePolicy(finalPolicy);

      // Step 4: Refresh data
      await fetchAllPolicies();

      // Step 5: Close modal and reset form
      setIsModalOpen(false);
      resetForm();

      // Step 6: If enabled, switch to configured policies tab
      if (isEnabled) {
        window.dispatchEvent(new Event('switchToConfiguredPolicies'));
      }

    } catch (err) {
      console.error("Error saving policy:", err);
      alert(`Error creating policy: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingPolicyId || !tenantId) {
      alert("Missing required data for update");
      return;
    }

    setIsLoading(true);
    const updatedPolicy: Partial<Policy> = {
      name,
      description,
      policy_text: generateRego(rules),
      enabled: isEnabled,
    };

    try {
      const res = await fetch(`http://192.168.108.192:8001/agent-gateway/v1/policies/${editingPolicyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPolicy),
      });

      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(`Failed to update policy: ${res.status} - ${errorData}`);
      }

      await fetchAllPolicies();
      setIsModalOpen(false);
      resetForm();

      // If enabled, switch to configured policies tab
      if (isEnabled) {
        window.dispatchEvent(new Event('switchToConfiguredPolicies'));
      }
    } catch (err) {
      console.error("Error updating policy:", err);
      alert(`Error updating policy: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setSelectedCategoryId("");
    setRules([]);
    setIsEnabled(false);
    setIsEditMode(false);
    setEditingPolicyId(null);
  };

  const handleEditPolicy = (policy: Policy) => {
    setName(policy.name);
    setDescription(policy.description);
    setIsEnabled(policy.enabled);
    setSelectedCategoryId(""); // Update if your backend provides it
    setRules([]); // Optional: parse policy.policy_text to populate
    setEditingPolicyId(policy.id);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const addNewRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: Date.now(),
        conditions: [{ id: Date.now(), field: "", operator: "", value: "" }],
      },
    ]);
  };

  const removeRule = (ruleId: number) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  // const addConditionToRule = (ruleId: number) => {
  //   setRules((prev) =>
  //     prev.map((rule) =>
  //       rule.id === ruleId
  //         ? {
  //           ...rule,
  //           conditions: [
  //             ...rule.conditions,
  //             { id: Date.now(), type: "field_match", field: "", operator: "", value: "" },
  //           ],
  //         }
  //         : rule
  //     )
  //   );
  // };


  const removeCondition = (ruleId: number, condId: number) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId
          ? { ...rule, conditions: rule.conditions.filter((c) => c.id !== condId) }
          : rule
      )
    );
  };

  const updateCondition = (ruleId: number, condId: number, key: string, value: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId
          ? {
            ...rule,
            conditions: rule.conditions.map((cond) =>
              cond.id === condId ? { ...cond, [key]: value } : cond
            ),
          }
          : rule
      )
    );
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md mt-2 mb-4 border-t-4 border-cyan-500">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
          <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
            All Available Policies
          </span>
        </h2>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          Create Policy
        </button>
      </div>

      <div className="space-y-3">
        {policies.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No policies available. Create your first policy to get started.
          </div>
        ) : (
          policies.map((policy) => (
            <div
              key={policy.id}
              className="border border-zinc-200 dark:border-zinc-700 p-4 rounded-md bg-white dark:bg-zinc-900 flex justify-between items-start"
            >
              <div>
                <h3 className="text-md font-semibold text-zinc-900 dark:text-zinc-100">{policy.name}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{policy.description}</p>
                <div className="flex items-center gap-2 mt-2">
                  {/* <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${
                    policy.enabled 
                      ? 'bg-emerald-100 text-emerald-700 ring-emerald-600/20' 
                      : 'bg-gray-100 text-gray-700 ring-gray-600/20'
                  }`}>
                    {policy.enabled ? 'Enabled' : 'Disabled'}
                  </span> */}
                </div>
              </div>
              <button
                onClick={() => handleEditPolicy(policy)}
                className="text-sm text-indigo-600 hover:underline"
              >
                ✏️ Edit
              </button>
            </div>
          ))
        )}
      </div>

      <Dialog open={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <Dialog.Panel className="bg-white dark:bg-zinc-900 rounded-lg p-6 w-full max-w-4xl shadow-lg max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Dialog.Title className="text-lg font-semibold mb-4 text-zinc-900 dark:text-white">
              {isEditMode ? "Edit Policy" : "Create New Policy"}
            </Dialog.Title>

            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full mb-3 p-2 border rounded"
              required
            >
              <option value="">Select Category *</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Policy Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mb-3 p-2 border rounded"
              required
            />

            <textarea
              placeholder="Policy Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full mb-3 p-2 border rounded"
              required
            />

            <button onClick={addNewRule} className="mb-4 px-3 py-2 bg-indigo-100 text-indigo-800 rounded hover:bg-indigo-200">
              + Add New Rule
            </button>

            {rules.map((rule) => (
              <div key={rule.id} className="mb-4 border border-gray-300 dark:border-zinc-600 rounded p-3 bg-zinc-50 dark:bg-zinc-800">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-green-700 dark:text-green-400">Effect: allow</span>
                  <button onClick={() => removeRule(rule.id)} className="text-red-600 hover:underline text-sm">
                    Delete Rule
                  </button>
                </div>
                <div className="font-medium mb-2">Conditions:</div>
                {rule.conditions.map((cond) => (
                  <div key={cond.id} className="flex flex-col gap-2 mb-2 border p-2 rounded bg-white dark:bg-zinc-800">

                    {/* Type Dropdown */}
                    <select
                      value={cond.type}
                      onChange={(e) => updateCondition(rule.id, cond.id, "type", e.target.value)}
                      className="border px-2 py-1 rounded text-sm w-2/4"
                    >
                      <option value="field_match">Field Match</option>
                      <option value="rate_limit">Rate Limiting</option>
                    </select>

                    {/* FIELD MATCH UI */}
                    {cond.type === "field_match" && (
                      <div className="flex flex-wrap gap-2 items-center">
                        <select
                          value={cond.field || ""}
                          onChange={(e) => updateCondition(rule.id, cond.id, "field", e.target.value)}
                          className="border px-2 py-1 rounded text-sm w-1/4"
                        >
                          <option value="">select</option>
                          <option value="target">target</option>
                          <option value="tenant">tenant</option>
                          <option value="request">request</option>
                        </select>

                        {cond.field === "request" && (
                          <select
                            value={cond.subField || ""}
                            onChange={(e) => updateCondition(rule.id, cond.id, "subField", e.target.value)}
                            className="border px-2 py-1 rounded text-sm w-2/4"
                          >
                            <option value="">select subfield</option>
                            <option value="user">user</option>
                            <option value="headers">headers</option>
                          </select>
                        )}

                        {(cond.field === "target" || cond.field === "tenant") && (
                          <select
                            value={cond.finalField || ""}
                            onChange={(e) => updateCondition(rule.id, cond.id, "finalField", e.target.value)}
                            className="border px-2 py-1 rounded text-sm w-2/4"
                          >
                            <option value="">select final field</option>
                            <option value="id">id</option>
                          </select>
                        )}

                        {cond.subField === "user" && (
                          <select
                            value={cond.finalField || ""}
                            onChange={(e) => updateCondition(rule.id, cond.id, "finalField", e.target.value)}
                            className="border px-2 py-1 rounded text-sm w-2/4"
                          >
                            <option value="">select user field</option>
                            <option value="id">id</option>
                            <option value="name">name</option>
                            <option value="role">role</option>
                          </select>
                        )}

                        {cond.subField === "headers" && (
                          <input
                            type="text"
                            placeholder="Header Key"
                            value={cond.finalField || ""}
                            onChange={(e) => updateCondition(rule.id, cond.id, "finalField", e.target.value)}
                            className="border px-2 py-1 rounded text-sm w-2/4"
                          />
                        )}

                        <select
                          value={cond.operator || ""}
                          onChange={(e) => updateCondition(rule.id, cond.id, "operator", e.target.value)}
                          className="border px-2 py-1 rounded text-sm w-2/4"
                        >
                          <option value="">operator</option>
                          <option value="equals">equals</option>
                          <option value="contains">contains</option>
                        </select>

                        <input
                          type="text"
                          value={cond.value || ""}
                          placeholder="Value"
                          onChange={(e) => updateCondition(rule.id, cond.id, "value", e.target.value)}
                          className="border px-2 py-1 rounded text-sm"
                        />
                      </div>
                    )}

                    {/* RATE LIMIT UI */}
                    {cond.type === "rate_limit" && (
                      <div className="flex flex-col gap-2">

                        <div className="flex gap-2">
                          <input
                            type="number"
                            className="border p-2 rounded w-full"
                            placeholder="Limit (e.g. 10)"
                            value={cond.limit ?? ""}
                            onChange={(e) => updateCondition(rule.id, cond.id, "limit", Number(e.target.value))}
                          />
                          <select
                            className="border p-2 rounded w-full"
                            value={cond.per || "hour"}
                            onChange={(e) => updateCondition(rule.id, cond.id, "per", e.target.value)}
                          >
                            {["second", "minute", "hour"].map((unit) => (
                              <option key={unit} value={unit}>
                                per {unit}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}


                    <button
                      onClick={() => removeCondition(rule.id, cond.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 mt-2"
                    >
                      🗑 Remove Condition
                    </button>
                  </div>
                ))}

                {/* <button onClick={() => addConditionToRule(rule.id)} className="mt-2 text-sm bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600">
                  + Add Condition
                </button> */}
              </div>
            ))}

            <div className="flex items-center space-x-2 my-4">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={() => setIsEnabled(!isEnabled)}
                id="enable-policy"
              />
              <label htmlFor="enable-policy" className="text-sm text-zinc-800 dark:text-zinc-100">
                Enable this policy (will appear in Configured Policies tab)
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="px-4 py-2 bg-zinc-300 dark:bg-zinc-700 text-black dark:text-white rounded"
                disabled={isLoading}
              >
                Cancel
              </button>
              {isEditMode ? (
                <button
                  onClick={handleUpdate}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? 'Updating...' : 'Update'}
                </button>
              ) : (
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating...' : 'Save'}
                </button>
              )}
            </div>
          </div>

          <div className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded">
            <h2 className="text-xl font-semibold mb-3 text-center text-zinc-800 dark:text-white">Generated Rego</h2>
            <pre className="bg-white dark:bg-zinc-900 p-4 rounded text-sm text-black dark:text-white overflow-auto whitespace-pre-wrap max-h-[300px]">
              {generateRego(rules)}
            </pre>
          </div>
        </Dialog.Panel>
      </Dialog>
    </div>
  );
};

export default ListOfPoliciesTab;
