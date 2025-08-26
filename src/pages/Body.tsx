import React, { useEffect, useState, useRef, useCallback } from "react";
import { AGENTS_URL, PROXY_URL } from "../utils/constants";
import Policy from "./models/components/playground/policy";
import { Trash2, Plus } from "lucide-react";
// === Types ===
interface Agent {
  name: string;
  pathPrefix: string;
  app_id: string;
}

interface RegistryAgent {
  name: string;
  app_url: string;
}

interface MappedAgent {
  name: string;
  hostWithPort: string;
  authorityHost: string;
  routePath: string;
  useTls: boolean;
}

interface CustomHeader {
  key: string;
  value: string;
  isNew: boolean;
  isDirty: boolean;
  originalKey: string;
  originalValue: string;
}

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

const Body: React.FC = () => {
  const [method, setMethod] = useState<string>("POST");
  const [rawPath, setRawPath] = useState<string>("");
  const [agent, setAgent] = useState<Agent | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [response, setResponse] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"Headers" | "Body">("Headers");
  const [customHeaders, setCustomHeaders] = useState<CustomHeader[]>([
    { key: "", value: "", isNew: true, isDirty: false, originalKey: "", originalValue: "" },
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);
  const [dropdownOpen, setDropdownOpen] = useState<{ agent: boolean; method: boolean }>({
    agent: false,
    method: false,
  });
  const [agentName, setAgentName] = useState<string>("");

  const agentRef = useRef<HTMLDivElement | null>(null);
  const methodRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await fetch(AGENTS_URL);
        const data = await res.json();
        const agentObjects: Agent[] =
          data.binds?.flatMap((bind: any) =>
            bind.listeners?.flatMap((listener: any) =>
              listener.routes
                ?.map((route: any) => {
                  const backend = route.backends?.[0];
                  const pathPrefix = route.matches?.[0]?.path?.pathPrefix;
                  // const app_id = backend.app_id;
                  if (backend && pathPrefix) return { name: backend.host.match(/^([^.]+)\./)[1].replace(/^\w/, (c:any) => c.toUpperCase()), pathPrefix };
                  return null;
                })
                .filter(Boolean)
            )
          ) ?? [];
        setAgents(agentObjects);
        if (agentObjects.length > 0) setAgent(agentObjects[0]);
      } catch (err) {
        console.error("Failed to fetch agents:", err);
      }
    };
    fetchAgents();
  }, []);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (!agentRef.current?.contains(event.target as Node)) {
      setDropdownOpen((prev) => ({ ...prev, agent: false }));
    }
    if (!methodRef.current?.contains(event.target as Node)) {
      setDropdownOpen((prev) => ({ ...prev, method: false }));
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  const handleHeaderChange = (index: number, field: keyof CustomHeader, value: string) => {
    setCustomHeaders((prev) =>
      prev.map((h, i) => {
        if (i !== index) return h;
        const updated = { ...h, [field]: value };
        const isChanged = !h.isNew && (updated.key !== h.originalKey || updated.value !== h.originalValue);
        return { ...updated, isDirty: isChanged };
      })
    );
  };

  const handleAddHeader = (index: number) => {
    setCustomHeaders((prev) => {
      const updated = [...prev];
      const added = updated[index];
      added.isNew = false;
      added.isDirty = false;
      added.originalKey = added.key;
      added.originalValue = added.value;
      return [...updated, { key: "", value: "", isNew: true, isDirty: false, originalKey: "", originalValue: "" }];
    });
  };

  const handleRemoveHeader = (index: number) => {
    setCustomHeaders((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateHeader = (index: number) => {
    setCustomHeaders((prev) =>
      prev.map((h, i) => {
        if (i !== index) return h;
        return { ...h, isDirty: false, originalKey: h.key, originalValue: h.value };
      })
    );
  };

  const sendToAgent = async () => {
    if (!agent) return;
    setLoading(true);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "app_id": agent.app_id,
        "tenant_id": "115bc9db-4017-4f69-9816-6ca32660f6d5",
        "path": `${agent.pathPrefix}${rawPath.startsWith("/") ? rawPath : `/${rawPath}`}`,
      };
      console.log("Headers:", headers);

      customHeaders.forEach(({ key, value, isNew }) => {
        if (key && value && !isNew) headers[key] = value;
      });

      const res = await fetch(PROXY_URL + "proxy/", {
        method,
        headers,
        body: ["POST", "PUT", "PATCH"].includes(method) ? input : undefined,
      });

      const json = await res.json();
      setResponse(JSON.stringify(json, null, 2));
    } catch (err: any) {
      setResponse("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncLoading(true);
    const REGISTRY_API = "https://agentregistry-api.dev.gcp.covasant.io/v2/api/app-registry/registry/?page_number=1&page_size=50";
    const GATEWAY_CONFIG_API = "http://192.168.108.192:15000/config";
    const token = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIwN1NWRE9RRUd6N09HUWlYaDZaM2VOVEZWaHQ4ejNXcHYzMXYtVUlFc0dzIn0.eyJleHAiOjE3NTUxMDMwOTUsImlhdCI6MTc1NTA2ODE5OCwiYXV0aF90aW1lIjoxNzU1MDY3MDk1LCJqdGkiOiI4NGYxY2E0Zi05MWQ0LTQyZTAtODdiZi1hNmJjMmM2YWUzNTEiLCJpc3MiOiJodHRwczovL2F1dGguZGV2LmdjcC5jb3Zhc2FudC5pby9yZWFsbXMvYWlmYWJyaWMiLCJzdWIiOiIyNGY5YzllOC04YmUwLTRjMWQtODc4YS1mNWRiMmFmOWYwMjEiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJhaWZhYnJpYyIsIm5vbmNlIjoiYTViZDNjNmEtNzdmNC00MDFhLTkxMWQtYmY2NTMyYjAzMTUwIiwic2Vzc2lvbl9zdGF0ZSI6IjBiZTNmZjAzLTQ3NzktNGNjZi05M2Q4LWUxZTJlNDRmMzVhYSIsImFjciI6IjAiLCJzY29wZSI6Im9wZW5pZCBwcm9maWxlIGVtYWlsIiwic2lkIjoiMGJlM2ZmMDMtNDc3OS00Y2NmLTkzZDgtZTFlMmU0NGYzNWFhIiwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJuYW1lIjoiU2hpdmExMjMgVmFyYWthbGEiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJzaGl2YSIsImdpdmVuX25hbWUiOiJTaGl2YTEyMyIsInJlYWxtX2lkIjoiMTE1YmM5ZGItNDAxNy00ZjY5LTk4MTYtNmNhMzI2NjBmNmQ1IiwiZmFtaWx5X25hbWUiOiJWYXJha2FsYSIsImVtYWlsIjoic2hpdmFAZ21haWwuY29tIn0.PqAVNkRR0295G7j1sJ2fZtU8_YzhR2PmHaJTJJyBrxGZxqd5JR0xmmRrHj_5fZmdpSL1xiHt50NKTZaqWuzq3Y_pm_EffnohDmGc6NqyVGVr2IEL27tg6UC8PKi0v3bO9_o5SvmE7KQRKbbu4T4kmT12OCFo-QPV3P-yANokU9TypkpOBtT7L7ZV7idcKh0w7wfflKvvbiUbgDPpVJ31luZj0-810EmXxHKauPXb3ZPQERqzHAtKZn2t6fYcMdYbcaDZVK6UwrwaHEzbvIa6xaQ_YGWRPrkRiSmWp6zU7pkuGDBQ-5QJ_zKLFaA7Bc2iiHeq5yp2_mWU-t-VvKeyLg"; // securely replace

    const AUTH_TOKEN = `Bearer ${token}`;
    const ORIGIN = "http://192.168.108.192:15000";

    try {
      console.log("Starting sync...");

      // Step 1: Fetch from registry
      const registryRes = await fetch(REGISTRY_API, {
        headers: {
          Authorization: AUTH_TOKEN,
          "Content-Type": "application/json",
          "X-Tenant": "aifabric",
        },
      });

      if (!registryRes.ok) {
        const errorText = await registryRes.text();
        throw new Error(`Registry API failed (${registryRes.status}): ${errorText}`);
      }

      const registryData = await registryRes.json();
      const rawAgents = registryData.items || [];

      console.log(`Found ${rawAgents.length} agents in registry`);

      // Map registry agents to your format with extra info for gateway config
      const mappedAgents = rawAgents.flatMap((agent: RegistryAgent) => {
        if (!agent.name || !agent.app_url) return [];

        try {
          const url = new URL(agent.app_url);
          const host = url.hostname;
          const port = url.port || (url.protocol === "https:" ? "443" : "80");
          const useTls = url.protocol === "https:";
          const routePath = `/${agent.name.toLowerCase().replace(/\s+/g, "")}`;

          return [{
            name: agent.name,
            hostWithPort: `${host}:${port}`,
            authorityHost: host,
            routePath,
            useTls,
          }];
        } catch {
          return [];
        }
      });

      console.log(`Mapped ${mappedAgents.length} valid agents`);

      if (mappedAgents.length === 0) {
        alert("No valid agents found in registry.");
        return;
      }

      // Step 2: Try to update gateway config (optional)
      let gatewaySuccess = false;
      try {
        const config = {
          binds: [
            {
              port: 8000,
              listeners: [
                {
                  gatewayName: "agent-gateway",
                  hostname: "*",
                  name: "agent-listener",
                  protocol: "HTTP",
                  routes: mappedAgents.map((agent: MappedAgent) => ({
                    backends: [
                      {
                        host: agent.hostWithPort,
                        // name: agent.name,
                      },
                    ],
                    matches: [
                      {
                        path: {
                          pathPrefix: agent.routePath,
                        },
                      },
                    ],
                    policies: {
                      ...(agent.useTls && {
                        backendTLS: {
                          insecure: true,
                          insecureHost: true,
                        },
                      }),
                      cors: {
                        allowCredentials: true,
                        allowHeaders: ["Content-Type", "Authorization"],
                        allowMethods: ["GET", "POST", "OPTIONS"],
                        allowOrigins: [ORIGIN],
                        exposeHeaders: [],
                        maxAge: null,
                      },
                      urlRewrite: {
                        authority: {
                          host: agent.authorityHost,
                        },
                        path: {
                          prefix: "/",
                        },
                      },
                    },
                  })),
                },
              ],
            },
          ],
        };

        const gatewayRes = await fetch(GATEWAY_CONFIG_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(config),
        });

        if (gatewayRes.ok) {
          console.log("Gateway config updated successfully");
          gatewaySuccess = true;
        } else {
          const errText = await gatewayRes.text();
          console.warn(`Gateway config update failed (${gatewayRes.status}): ${errText}`);
        }
      } catch (gatewayErr) {
        console.warn("Gateway config update failed:", gatewayErr);
      }

      // Step 3: Update local agents state (this always works)
      const simpleAgents = mappedAgents.map(({ name, routePath }: MappedAgent) => ({
        name,
        pathPrefix: routePath,
      }));

      setAgents(simpleAgents);
      setAgent(simpleAgents[0]);

      const successMessage = gatewaySuccess
        ? "Sync successful ✅ (Registry + Gateway updated)"
        : "Sync successful ✅ (Registry updated, Gateway unavailable)";

      alert(successMessage);
      console.log("Sync completed successfully");

    } catch (err: any) {
      console.error("Sync failed:", err);
      alert(`Sync failed: ${err.message}`);
    } finally {
      setSyncLoading(false);
    }
  };


  return (
    <div className="max-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
      <div className="h-full mt-4 w-full flex flex-col justify-center bg-gray-50 dark:bg-gray-800">
        {/* Title */}
        <div className="relative">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
              Playground
            </span>
          </h1>
          <div className="absolute left-0 -bottom-1 h-1 w-16 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
        </div>

        <div className="tremor-Card-root relative w-full text-left ring-1 ring-tremor-ring dark:ring-dark-tremor-ring dark:shadow-dark-tremor-card dark:border-dark-tremor-brand rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-4 h-full mb-4">
          {/* Header Buttons */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="font-bold text-gray-900 dark:text-white text-xl" mt-2></h1>
            <div className="flex gap-2">
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                onClick={handleSync}
                disabled={syncLoading}
              >
                {syncLoading ? "Syncing..." : "Sync"}
              </button>
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                onClick={() => setShowModal(true)}
              >
                Manage Policies
              </button>
            </div>
            {showModal && <Policy onClose={() => setShowModal(false)} />}
          </div>

          {/* Agent Selector */}
          <div className="mb-4 flex items-center gap-2">
            <div className="relative" ref={agentRef}>
              <div
                className="text-sm text-gray-700 dark:text-gray-300 overflow-x-auto border p-2 rounded"
                onClick={() => setDropdownOpen((prev) => ({ ...prev, agent: !prev.agent }))}
              >
                {agent?.name || "Select Agent"}
              </div>
              {dropdownOpen.agent && (
                <div
                  className="absolute z-10 bg-white dark:bg-gray-700 border mt-1 w-full rounded shadow max-h-48 overflow-y-auto overflow-x-hidden"
                  style={{ scrollbarGutter: "stable" }}
                >
                  {agents.map((a,id) => (
                    <div
                      key={id}
                      className="p-2 hover:bg-blue-100 dark:hover:bg-gray-600 cursor-pointer"
                      onClick={() => {
                        setAgent(a);
                        setDropdownOpen((prev) => ({ ...prev, agent: false }));
                      }}
                    >
                      {a.name}
                    </div>
                  ))}
                </div>


              )}
            </div>

            <div className="relative" ref={methodRef}>
              <div
                className="border px-4 py-2 rounded cursor-pointer w-[100px] bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                onClick={() => setDropdownOpen((prev) => ({ ...prev, method: !prev.method }))}
              >
                {method}
              </div>
              {dropdownOpen.method && (
                <div className="absolute z-10 bg-white dark:bg-gray-700 border mt-1 w-full rounded shadow">
                  {HTTP_METHODS.map((m) => (
                    <div
                      key={m}
                      className="p-2 hover:bg-blue-100 dark:hover:bg-gray-600 cursor-pointer"
                      onClick={() => {
                        setMethod(m);
                        setDropdownOpen((prev) => ({ ...prev, method: false }));
                      }}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 flex items-center">
              <input
                className="border p-2 flex-1 rounded-r text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700"
                placeholder="/path"
                value={rawPath}
                onChange={(e) => setRawPath(e.target.value)}
              />
            </div>

            <button
              className={`bg-green-500 text-white px-4 py-2 rounded hover:scale-95 ${loading ? "cursor-wait opacity-60" : ""
                }`}
              onClick={sendToAgent}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </div>

          {/* Tabs */}
          <div className="mb-2 flex border-b dark:border-gray-700">
            {["Headers", "Body"].map((tab) => (
              <button
                key={tab}
                className={`px-4 py-2 font-semibold ${activeTab === tab
                  ? "border-b-2 border-sky-500 text-sky-600 dark:text-sky-400"
                  : "text-gray-500 dark:text-gray-400"
                  }`}
                onClick={() => setActiveTab(tab as "Headers" | "Body")}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="mb-6 flex gap-6">
            <div className="flex flex-col flex-1">
              <label className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Agent Name</label>
              <input
                type="text"
                className="text-sm text-gray-700 dark:text-gray-300 border p-2 rounded"
                value={agentName}
                onChange={e => setAgentName(e.target.value)}
                placeholder="Enter agent name"
              />
            </div>
            <div className="flex flex-col flex-1">
              <label className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Agent ID</label>
              <input
                type="text"
                className="text-sm text-gray-700 dark:text-gray-300 border p-2 rounded"
                value={agent?.app_id || ""}
                onChange={() => { }}
                placeholder="Agent ID (auto or manual)"
                disabled
              />
            </div>
          </div>

          {/* Headers */}
          {activeTab === "Headers" && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Headers</h2>
              {customHeaders.map((header, index) => (
                <div key={index} className="flex gap-2 mb-2 items-center">
                  <input
                    className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border p-2 flex-1 rounded"
                    placeholder="Header name"
                    value={header.key}
                    onChange={(e) => handleHeaderChange(index, "key", e.target.value)}
                  />
                  <input
                    className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border p-2 flex-1 rounded"
                    placeholder="Header value"
                    value={header.value}
                    onChange={(e) => handleHeaderChange(index, "value", e.target.value)}
                  />
                  {header.isNew ? (
                    <button
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                      onClick={() => handleAddHeader(index)}
                      disabled={!header.key || !header.value}
                    >
                      <Plus className="inline mr-1" />
                    </button>
                  ) : (
                    <>
                      <button
                        className={`px-4 py-2 rounded text-white ${header.isDirty
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-gray-500 cursor-default"
                          }`}
                        onClick={() => handleUpdateHeader(index)}
                        disabled={!header.isDirty}
                      >
                        Update
                      </button>
                      <button
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        onClick={() => handleRemoveHeader(index)}
                      >
                        <Trash2 className="inline mr-1" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Body */}
          {activeTab === "Body" && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Body</h2>
              <textarea
                className="border w-full p-2 h-32 rounded font-mono text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700"
                placeholder="Raw request body (JSON, etc.)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </div>
          )}


          {/* Agent Response */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Agent Response
            </h2>
            <pre className="bg-gray-100 dark:bg-gray-700 p-4 rounded whitespace-pre-wrap overflow-scroll text-sm text-gray-800 dark:text-gray-200">
              {response}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Body;
