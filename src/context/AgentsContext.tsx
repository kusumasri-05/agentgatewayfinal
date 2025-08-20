// src/context/LLMLogsContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { get } from "../api/io";
import { useKeycloak } from "@react-keycloak/web";

const AgentsContext = createContext<any>(undefined);

export const AgentsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [agentsList, setAgentsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { keycloak } = useKeycloak();

  const fetchTenantSpecificAgents = async (
    page: number = currentPage,
    size: number = pageSize,
    model: string = "all",
    status: string = "all"
  ) => {
    setLoading(true);
    const tenant_id = keycloak.idTokenParsed?.realm_id || "";

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
      });

      if (model !== "all") queryParams.append("model", model);
      if (status !== "all") queryParams.append("status", status);

      const res = await get(
        "main",
        `/apps/?tenant_id=${tenant_id}&mode=agent&${queryParams.toString()}`
      );

      setAgentsList(res || []);
      //   setTotalCount(res.data.total || res.data.length || 0);
      setCurrentPage(page);
      setPageSize(size);
    } catch (err) {
      console.error("Error fetching LLM logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (keycloak) {
      fetchTenantSpecificAgents();
    }
  }, [keycloak]);

  return (
    <AgentsContext.Provider
      value={{
        agentsList,
        setAgentsList,
        loading,
        fetchTenantSpecificAgents,
        totalCount,
        currentPage,
        pageSize,
        setCurrentPage,
        setPageSize,
        tenant_id: keycloak.idTokenParsed?.realm_id || "",
      }}
    >
      {children}
    </AgentsContext.Provider>
  );
};
export const useAgent = () => {
  const context = useContext(AgentsContext);
  if (!context) {
    throw new Error("useAgent must be used within an AgentProvider");
  }
  return context;
};
