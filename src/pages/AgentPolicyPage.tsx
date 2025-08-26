import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Trash2Icon, PlusIcon, X } from "lucide-react";
import axios from "axios";

import { useAgent } from "../context/AgentsContext";

interface PolicyCondition {
    id: string;
    field: string;
    operator: string;
    value: string;
    subfield?: string;
    subsubfield?: string;
    headerKey?: string;
    headerValue?: string;
}

interface PolicyRule {
    type?: 'field_match' | 'rate_limit'; // NEW
    effect: 'allow' | 'deny';
    conditions: PolicyCondition[];
    limit?: number; // NEW for rate_limit
    per?: 'second' | 'minute' | 'hour'; // NEW for rate_limit
}

const FieldMatchComponent = ({
    rule,
    ruleIndex,
    onRuleChange,
    onRuleDelete,
    // onAddCondition,
    onConditionChange,
    onConditionDelete,
    onConditionClick,
    selected
}: any) => {
    return (
        <div className="border p-3 rounded bg-gray-50 mb-2 relative">
            {/* Type Dropdown */}
            <div className="flex items-center gap-2 mb-2">
                <label className="text-sm font-medium">Type:</label>
                <select
                    className="border rounded p-1 text-sm w-1/2"
                    value={rule.type || 'field_match'}
                    onChange={e => {
                        const updated = { ...rule, type: e.target.value };
                        if (e.target.value === 'rate_limit') {
                            updated.conditions = [];
                            updated.limit = 0;
                            updated.per = 'second';
                        } else {
                            updated.conditions = [
                                { id: `${Date.now()}-${Math.random()}`, field: '', operator: '', value: '' }
                            ];
                            delete updated.limit;
                            delete updated.per;
                        }
                        onRuleChange(ruleIndex, updated);
                    }}
                >
                    <option value="field_match">field_match</option>
                    <option value="rate_limit">rate_limit</option>
                </select>

                {rule.type === 'field_match' && (
                    <>
                        <div className="text-sm font-medium ml-2 ">Effect:</div>
                        <select
                            className="border rounded p-1 text-sm w-1/4"
                            value={rule.effect}
                            onChange={e => onRuleChange(ruleIndex, { ...rule, effect: e.target.value })}
                        >
                            <option value="allow">Allow</option>
                            <option value="deny">Deny</option>
                        </select>
                    </>
                )}
            </div>

            {/* Rate Limit Inputs */}
            {rule.type === 'rate_limit' && (
                <div className="flex gap-2 mb-4">
                    <input
                        type="number"
                        className="border p-1 rounded w-1/2 text-sm"
                        placeholder="Limit (e.g. 10)"
                        value={rule.limit ?? ''}
                        onChange={e => onRuleChange(ruleIndex, { ...rule, limit: Number(e.target.value) })}
                    />
                    <select
                        className="border p-1 rounded w-1/2 text-sm"
                        value={rule.per || 'second'}
                        onChange={e => onRuleChange(ruleIndex, { ...rule, per: e.target.value })}
                    >
                        {['second', 'minute', 'hour'].map(unit => (
                            <option key={unit} value={unit}>
                                per {unit}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Field Match UI */}
            {rule.type === 'field_match' && rule.conditions.map((cond: any, condIdx: number) => {
                const isSelected = selected && selected.ruleIdx === ruleIndex && selected.condIdx === condIdx;
                const isRequest = cond.field === "request";
                const isRequestUser = cond.subfield === "user";

                return (
                    <div
                        className={`flex flex-wrap gap-2 mb-2 cursor-pointer ${isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''}`}
                        key={condIdx}
                        onClick={() => onConditionClick?.(ruleIndex, condIdx)}
                    >
                        {/* Field Dropdown */}
                        <select
                            className="border rounded p-1 text-sm w-1/4"
                            value={cond.field}
                            onChange={e => {
                                const field = e.target.value;
                                const updatedCond: any = {
                                    field,
                                    operator: '',
                                    value: '',
                                    subfield: '',
                                    subsubfield: '',
                                };
                                if (field === "request") {
                                    updatedCond.subfield = '';
                                    updatedCond.headerKey = '';
                                    updatedCond.headerValue = '';
                                }
                                onConditionChange(ruleIndex, condIdx, updatedCond);
                            }}
                        >
                            <option value="">Select</option>
                            <option value="target">target</option>
                            <option value="tenant">tenant</option>
                            <option value="request">request</option>
                        </select>

                        {/* Subfield Dropdowns */}
                        {(cond.field === "target" || cond.field === "tenant") && (
                            <select
                                className="border rounded p-1 text-sm w-1/4"
                                value={cond.subfield || ''}
                                onChange={e => {
                                    onConditionChange(ruleIndex, condIdx, { ...cond, subfield: e.target.value });
                                }}
                            >
                                <option value="">Select</option>
                                <option value="id">id</option>
                            </select>
                        )}

                        {isRequest && (
                            <select
                                className="border rounded p-1 text-sm w-1/4"
                                value={cond.subfield || ''}
                                onChange={e => {
                                    const subfield = e.target.value;
                                    const updatedCond: any = {
                                        ...cond,
                                        subfield,
                                        subsubfield: '',
                                        value: '',
                                    };
                                    if (subfield === 'headers') {
                                        updatedCond.headerKey = '';
                                        updatedCond.headerValue = '';
                                    }
                                    onConditionChange(ruleIndex, condIdx, updatedCond);
                                }}
                            >
                                <option value="">Select</option>
                                <option value="user">user</option>
                                <option value="headers">headers</option>
                            </select>
                        )}

                        {isRequestUser && (
                            <select
                                className="border rounded p-1 text-sm w-1/4"
                                value={cond.subsubfield || ''}
                                onChange={e =>
                                    onConditionChange(ruleIndex, condIdx, { ...cond, subsubfield: e.target.value })
                                }
                            >
                                <option value="">Select</option>
                                <option value="id">id</option>
                                <option value="name">name</option>
                                <option value="role">role</option>
                            </select>
                        )}

                        {/* Operator */}
                        <select
                            className="border rounded p-1 text-sm w-1/4"
                            value={cond.operator}
                            onChange={e => onConditionChange(ruleIndex, condIdx, { ...cond, operator: e.target.value })}
                        >
                            <option value="">Operator</option>
                            <option value="equals">equals</option>
                            <option value="not_equals">not equals</option>
                            <option value="contains">contains</option>
                        </select>

                        {/* Value textbox (skip for headers field) */}
                        {cond.subfield === "headers" ? (
                            <>
                                <input
                                    type="text"
                                    placeholder="Header key"
                                    value={cond.headerKey || ''}
                                    onChange={e => onConditionChange(ruleIndex, condIdx, { ...cond, headerKey: e.target.value })}
                                    className="border rounded p-1 text-sm w-1/4"
                                />
                                <input
                                    type="text"
                                    placeholder="Header value"
                                    value={cond.headerValue || ''}
                                    onChange={e => onConditionChange(ruleIndex, condIdx, { ...cond, headerValue: e.target.value })}
                                    className="border rounded p-1 text-sm w-1/4"
                                />
                            </>
                        ) : (
                            <input
                                type="text"
                                placeholder="Value"
                                value={cond.value}
                                onChange={e => onConditionChange(ruleIndex, condIdx, { ...cond, value: e.target.value })}
                                className="border rounded p-1 text-sm w-1/4"
                            />
                        )}

                        {/* <button
                            className="text-red-500"
                            onClick={e => {
                                e.stopPropagation();
                                onRuleDelete(ruleIndex); // delete entire rule
                            }}
                            type="button"
                        >
                            <Trash2Icon size={16} />
                        </button> */}

                    </div>
                );
            })}

            {/* {rule.type === 'field_match' && (
                <button onClick={onAddCondition} className="mb-4 px-3 py-2 bg-indigo-100 text-indigo-800 rounded hover:bg-indigo-200">
                    + Add New Condition
                </button>
            )} */}

            <div className="flex justify-end mt-2">
                <button
                    className="text-red-500 flex items-center gap-1 text-sm"
                    onClick={() => onRuleDelete(ruleIndex)}
                    type="button"
                >
                    <Trash2Icon size={16} /> Delete Rule
                </button>
            </div>
        </div>
    );
};




const AgentPolicyPage: React.FC = () => {
    const [, setPolicies] = useState<any[]>([]);
    const [enabledAgentPolicies, setEnabledAgentPolicies] = useState<any[]>([]);
    const [allPolicies, setAllPolicies] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState<"configured" | "list">("configured");

    // const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

    const [showModal, setShowModal] = useState(false);
    const [newPolicy, setNewPolicy] = useState({
        category: "",
        name: "",
        description: "",
        enabled: false,
        rules: [] as PolicyRule[],
    });


    const { agentId = "" } = useParams();
    const { tenant_id } = useAgent();

    const fetchPolicies = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch agent assigned policies
            const assignedRes = await axios.get(
                `http://192.168.108.192:8001/agent-gateway/v1/agents/${agentId}/policies`
            );
            const assigned = assignedRes.data || [];
            setPolicies(assigned);

            // Fetch all policies
            const allRes = await axios.get(
                `http://192.168.108.192:8001/agent-gateway/v1/policies`
            ); 2
            const all = allRes.data || [];
            setAllPolicies(all);

            // Use tenant_id from context
            // Fetch enabled tenant policies (inherited)
            let inheritedPolicies: any[] = [];
            if (tenant_id) {
                try {
                    const tenantPoliciesRes = await axios.get(`http://192.168.108.192:8001/agent-gateway/v1/tenants/${tenant_id}/policies`);
                    const tenantPolicies = tenantPoliciesRes.data || [];
                    const enabledTenantPolicies = tenantPolicies.filter((p: any) => p.enabled);
                    inheritedPolicies = enabledTenantPolicies.map((tp: any) => {
                        const matched = all.find((p: any) => p.id === tp.policy_id);
                        return matched ? { ...matched, enabled: true, policy_scope: 'tenant', inherited: true } : null;
                    }).filter(Boolean);
                } catch (err) {
                    console.error("Failed to fetch tenant policies for inheritance", err);
                }
            }

            // Merge agent and inherited policies for configured tab
            const enabled = [
                ...assigned
                    .filter((a: any) => a.enabled)
                    .map((a: any) => {
                        const matched = all.find((p: any) => p.id === a.policy_id);
                        return matched ? { ...matched, enabled: true, policy_scope: 'agent', inherited: false } : null;
                    })
                    .filter(Boolean),
                ...inheritedPolicies
            ];

            setEnabledAgentPolicies(enabled);
        } catch {
            setError("Failed to load configured policies.");
        } finally {
            setLoading(false);
        }
    };

    const fetchAllPolicies = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(
                `http://192.168.108.192:8001/agent-gateway/v1/policies`
            );
            setAllPolicies(response.data || []);
        } catch {
            setError("Failed to load all policies.");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(
                "http://192.168.108.192:8001/agent-gateway/v1/policy-categories"
            );
            setCategories(response.data || []);
        } catch {
            console.error("Failed to fetch categories");
        }
    };

    useEffect(() => {
        fetchPolicies();
    }, []);

    useEffect(() => {
        if (activeTab === "list") {
            fetchAllPolicies();
        }
    }, [activeTab]);

    const handleRefresh = () => {
        setSearchTerm("");
        activeTab === "configured" ? fetchPolicies() : fetchAllPolicies();
    };

    const filteredPolicies = enabledAgentPolicies.filter(
        (policy) =>
            policy.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            policy.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredAllPolicies = allPolicies.filter(
        (policy) =>
            policy.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            policy.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddRule = () => {
        setNewPolicy({
            ...newPolicy,
            rules: [
                ...newPolicy.rules,
                {
                    type: 'field_match', // NEW default
                    effect: 'allow',
                    conditions: [
                        { id: `${Date.now()}-${Math.random()}`, field: '', operator: '', value: '' }
                    ]
                }
            ]
        });
    };

    // Generate full Rego policy text
    const getRegoPolicyText = () => {
        return newPolicy.rules
            .map((rule) => {
                if (rule.type === "rate_limit") {
                    // NEW FORMAT
                    return `allow {\n  is_under_rate_limit(input.request.user.id, ${rule.limit}, "${rule.per}")\n}`;
                }

                const conditionsText = rule.conditions
                    .map((cond) => {
                        let path = "";
                        if (cond.field === "target" || cond.field === "tenant") {
                            path = `input.${cond.field}.${cond.subfield}`;
                            const operatorSymbol =
                                cond.operator === "equals"
                                    ? "=="
                                    : cond.operator === "not_equals"
                                        ? "!="
                                        : cond.operator === "contains"
                                            ? "contains"
                                            : "";
                            return `  ${path} ${operatorSymbol} "${cond.value}"`;
                        }
                        if (cond.field === "request") {
                            if (cond.subfield === "headers") {
                                path = `input.request.headers["${cond.headerKey}"]`;
                                const operatorSymbol =
                                    cond.operator === "equals"
                                        ? "=="
                                        : cond.operator === "not_equals"
                                            ? "!="
                                            : cond.operator === "contains"
                                                ? "contains"
                                                : "";
                                return `  ${path} ${operatorSymbol} "${cond.headerValue}"`;
                            } else if (cond.subfield && cond.subsubfield) {
                                path = `input.request.${cond.subfield}.${cond.subsubfield}`;
                            } else if (cond.subfield) {
                                path = `input.request.${cond.subfield}`;
                            } else {
                                path = "input.request";
                            }
                            const operatorSymbol =
                                cond.operator === "equals"
                                    ? "=="
                                    : cond.operator === "not_equals"
                                        ? "!="
                                        : cond.operator === "contains"
                                            ? "contains"
                                            : "";
                            return `  ${path} ${operatorSymbol} "${cond.value}"`;
                        }
                        path = `input.${cond.field}`;
                        const operatorSymbol =
                            cond.operator === "equals"
                                ? "=="
                                : cond.operator === "not_equals"
                                    ? "!="
                                    : cond.operator === "contains"
                                        ? "contains"
                                        : "";
                        return `  ${path} ${operatorSymbol} "${cond.value}"`;
                    })
                    .join("\n");
                return `${rule.effect} {\n${conditionsText}\n}`;
            })
            .join("\n\n");
    };


    const handleRuleChange = (ruleIdx: number, updatedRule: PolicyRule) => {
        const updatedRules = [...newPolicy.rules];
        updatedRules[ruleIdx] = updatedRule;
        setNewPolicy({ ...newPolicy, rules: updatedRules });
    };

    const handleRuleDelete = (ruleIdx: number) => {
        const updatedRules = [...newPolicy.rules];
        updatedRules.splice(ruleIdx, 1);
        setNewPolicy({ ...newPolicy, rules: updatedRules });
    };

    // const handleAddCondition = (ruleIdx: number) => {
    //     const updatedRules = [...newPolicy.rules];
    //     updatedRules[ruleIdx].conditions.push({ id: `${Date.now()}-${Math.random()}`, field: '', operator: '', value: '' });
    //     setNewPolicy({ ...newPolicy, rules: updatedRules });
    // };

    const handleConditionChange = (ruleIdx: number, condIdx: number, updatedCond: PolicyCondition) => {
        const updatedRules = [...newPolicy.rules];
        updatedRules[ruleIdx].conditions[condIdx] = updatedCond;
        setNewPolicy({ ...newPolicy, rules: updatedRules });
    };

    const handleConditionDelete = (ruleIdx: number, condIdx: number) => {
        const updatedRules = [...newPolicy.rules];
        updatedRules[ruleIdx].conditions.splice(condIdx, 1);
        setNewPolicy({ ...newPolicy, rules: updatedRules });
    };

    const openCreateModal = () => {
        setNewPolicy({
            category: "",
            name: "",
            description: "",
            enabled: false,
            rules: [],
        });
        setShowModal(true);
        fetchCategories();
    };


    const handleSavePolicy = async () => {
        if (!newPolicy.name || !newPolicy.description || !newPolicy.category) return;

        const policy_scope = agentId ? "agent" : "tenant";
        const policy_text = getRegoPolicyText(); // Use the correct logic

        const payload = {
            name: newPolicy.name,
            description: newPolicy.description,
            policy_text,
            policy_scope,
            enabled: newPolicy.enabled,
            category_id: newPolicy.category,
        };

        try {
            const res = await axios.post(
                "http://192.168.108.192:8001/agent-gateway/v1/policies",
                payload
            );
            const created = res.data;
            const policyId = created.id;

            if (agentId && newPolicy.enabled) {
                await axios.post(
                    `http://192.168.108.192:8001/agent-gateway/v1/agents/${agentId}/policies`,
                    { policy_id: policyId, enabled: true, tenant_id, policy_scope: "agent" }
                );
            }

            setShowModal(false);
            setNewPolicy({ category: "", name: "", description: "", enabled: false, rules: [] });
            setActiveTab("configured");
            await fetchPolicies();
        } catch (err) {
            alert("Failed to save policy");
            console.error(err);
        }
    };

    // Edit policy handler
    function handleEditPolicy(policy: any) {
        setNewPolicy({
            category: policy.category_id || "",
            name: policy.name || "",
            description: policy.description || "",
            enabled: policy.enabled || false,
            rules: parsePolicyTextToRules(policy.policy_text) || [],
        });
        setShowModal(true);
        fetchCategories();
    }

    // Helper to parse policy_text back to rules (simple version)
    function parsePolicyTextToRules(policyText: string): PolicyRule[] {
        if (!policyText) return [];
        const ruleBlocks = policyText.split(/\n\n+/).filter(Boolean);
        return ruleBlocks.map((block) => {
            // NEW: detect rate_limit in function-call style
            if (block.includes("is_under_rate_limit")) {
                const match = block.match(
                    /is_under_rate_limit\(input\.request\.user\.id,\s*(\d+),\s*"(second|minute|hour)"\)/
                );
                return {
                    type: "rate_limit",
                    effect: "allow",
                    conditions: [],
                    limit: match ? Number(match[1]) : 0,
                    per: (match ? match[2] : "second") as "second" | "minute" | "hour",
                };
            }

            const effectMatch = block.match(/^(allow|deny)\s*\{/);
            const effect = (effectMatch ? effectMatch[1] : "allow") as
                | "allow"
                | "deny";
            const condLines = block.split(/\n/).slice(1, -1);
            const conditions = condLines.map((line) => {
                const match = line
                    .trim()
                    .match(
                        /^input\.(\w+)(?:\.(\w+))?(?:\.(\w+))?\s+(==|!=|contains)\s+\"(.*)\"$/
                    );
                if (match) {
                    return {
                        id: `${Date.now()}-${Math.random()}`,
                        field: match[1],
                        subfield: match[2] || "",
                        subsubfield: match[3] || "",
                        operator:
                            match[4] === "=="
                                ? "equals"
                                : match[4] === "!="
                                    ? "not_equals"
                                    : "contains",
                        value: match[5],
                    };
                }
                return { id: `${Date.now()}-${Math.random()}`, field: "", operator: "", value: "" };
            });
            return { type: "field_match", effect, conditions };
        });
    }

    return (
        <div className="flex flex-col m-2">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                    <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                        View Policies
                    </span>
                </h1>
                {activeTab === "list" && (
                    <button
                        onClick={openCreateModal}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center gap-2 text-sm"
                    >
                        <PlusIcon size={16} />
                        Create Policy
                    </button>
                )}
            </div>

            <div className="mb-4 flex space-x-4 border-b pb-2">
                <button
                    onClick={() => setActiveTab("configured")}
                    className={`font-semibold pb-1 ${activeTab === "configured"
                        ? "text-blue-700 border-b-2 border-blue-700"
                        : "text-gray-500"
                        }`}
                >
                    Configured Policy
                </button>
                <button
                    onClick={() => setActiveTab("list")}
                    className={`font-semibold pb-1 ${activeTab === "list"
                        ? "text-blue-700 border-b-2 border-blue-700"
                        : "text-gray-500"
                        }`}
                >
                    List of Policies
                </button>
            </div>

            <div className="tremor-Card-root relative w-full ring-1 ring-gray-300 rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2 h-full mb-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
                    <div>
                        <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                            {activeTab === "configured"
                                ? "Configured Gateway Policies"
                                : "All Available Policies"}
                        </h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            {activeTab === "configured"
                                ? "Review and manage the currently active gateway policies below."
                                : "List of all available policies from the policy catalog."}
                        </p>
                    </div>
                    <div className="flex gap-2 mt-2 md:mt-0">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search policies..."
                            className="px-3 py-2 border rounded-md text-sm dark:bg-zinc-800 dark:text-white"
                        />
                        <button
                            onClick={handleRefresh}
                            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                        >
                            Refresh
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center text-zinc-500 py-8">Loading policies...</div>
                ) : error ? (
                    <div className="text-center text-red-500 py-8">{error}</div>
                ) : (activeTab === "configured" ? filteredPolicies : filteredAllPolicies).length === 0 ? (
                    <div className="text-center text-zinc-500 py-8">No policies found.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
                        {(activeTab === "configured" ? filteredPolicies : filteredAllPolicies).map((policy) => {
                            // Show 'Inherited' badge for inherited tenant policies in configured view
                            const isInherited = policy.inherited === true;
                            return (
                                <div
                                    key={policy.id}
                                    className="group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-md transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg cursor-pointer border border-zinc-200 dark:border-zinc-800"
                                    style={{ minHeight: 180, paddingBottom: 60 }}
                                >
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{policy.name}</h3>
                                        {activeTab === "configured" && policy.inherited && (
                                            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-300 ml-2">
                                                Inherited
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                                        {policy.description?.length > 80
                                            ? `${policy.description.slice(0, 90)}...`
                                            : policy.description}
                                    </p>

                                    {activeTab === "list" && (
                                        <button
                                            className="absolute bottom-4 right-4 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => handleEditPolicy(policy)}
                                        >
                                            Edit
                                        </button>
                                    )}
                                </div>

                            );
                        })}
                    </div>
                )}

            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
                    <div className="bg-white p-6 rounded-xl w-full max-w-4xl shadow-xl relative flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex-1 min-w-0">
                            <button
                                className="absolute top-2 right-2 text-gray-600 hover:text-red-500"
                                onClick={() => setShowModal(false)}
                            >
                                <X />
                            </button>
                            <h2 className="text-xl font-bold mb-4">Create New Policy</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium">Category</label>
                                    <select
                                        className="w-full border rounded px-3 py-2"
                                        value={newPolicy.category}
                                        onChange={(e) =>
                                            setNewPolicy({ ...newPolicy, category: e.target.value })
                                        }
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map((cat: any) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Policy Name</label>
                                    <input
                                        type="text"
                                        className="w-full border rounded px-3 py-2"
                                        value={newPolicy.name}
                                        onChange={(e) =>
                                            setNewPolicy({ ...newPolicy, name: e.target.value })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Description</label>
                                    <textarea
                                        className="w-full border rounded px-3 py-2"
                                        value={newPolicy.description}
                                        onChange={(e) =>
                                            setNewPolicy({ ...newPolicy, description: e.target.value })
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2"></label>
                                    {newPolicy.rules.map((rule, ruleIdx) => (
                                        <FieldMatchComponent
                                            key={ruleIdx}
                                            rule={rule}
                                            ruleIndex={ruleIdx}
                                            onRuleChange={handleRuleChange}
                                            onRuleDelete={handleRuleDelete}
                                            // onAddCondition={() => handleAddCondition(ruleIdx)}
                                            onConditionChange={handleConditionChange}
                                            onConditionDelete={handleConditionDelete}
                                        // onConditionClick and selected props removed
                                        />
                                    ))}
                                    <button onClick={handleAddRule} className="mb-4 px-3 py-2 bg-indigo-100 text-indigo-800 rounded hover:bg-indigo-200">
                                        + Add New Rule
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 mt-2">
                                    <input
                                        type="checkbox"
                                        checked={newPolicy.enabled}
                                        onChange={(e) =>
                                            setNewPolicy({ ...newPolicy, enabled: e.target.checked })
                                        }
                                    />
                                    <label className="text-sm">Enabled</label>
                                </div>

                                <button
                                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                    onClick={handleSavePolicy}
                                >
                                    Save Policy
                                </button>
                            </div>
                        </div>
                        {/* Rego Preview Panel */}
                        <div className="w-full md:w-1/2 bg-gray-50 rounded-xl p-4 border border-gray-200 overflow-auto max-h-[80vh]">
                            <h3 className="font-semibold text-gray-800 mb-2">Configured Policy Preview</h3>
                            <div>

                                <pre className="bg-white dark:bg-zinc-900 p-4 rounded text-sm text-black dark:text-white overflow-auto whitespace-pre-wrap max-h-[300px]">
                                    {getRegoPolicyText() || '// Rego policy will appear here'}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AgentPolicyPage;
