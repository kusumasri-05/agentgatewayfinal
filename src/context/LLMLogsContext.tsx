// src/context/LLMLogsContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { LLMLog } from "../types";

interface LLMLogsContextType {
  // llmLogs: LLMLog[];
  llmLogs: any;
  setLLMLogs: React.Dispatch<React.SetStateAction<LLMLog[]>>;
  loading: boolean;
  fetchLogs: (
    page?: number,
    size?: number,
    model?: string,
    status?: string
  ) => Promise<void>;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  setPageSize: React.Dispatch<React.SetStateAction<number>>;
}

const LLMLogsContext = createContext<LLMLogsContextType | undefined>(undefined);

export const LLMLogsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [llmLogs, setLLMLogs] = useState<LLMLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchLogs = async (
    page: number = currentPage,
    size: number = pageSize,
    model: string = "all",
    status: string = "all"
  ) => {
    setLoading(true);

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
      });

      if (model !== "all") queryParams.append("model", model);
      if (status !== "all") queryParams.append("status", status);

      // const res = await axios.get(
      //   `https://aifabric-litellm.covasant.io/v2/logs?${queryParams.toString()}`
      // );
      const res = await axios.get(
        `https://aifabric-litellm.covasant.io/v2/logs?${queryParams.toString()}`
      );

      setLLMLogs(res.data.items || []);
      // console.log("LLMLogs:", res.data);
      setTotalCount(res.data.total || res.data.length || 0);
      setCurrentPage(page);
      setPageSize(size);
    } catch (err) {
      console.error("Error fetching LLM logs:", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <LLMLogsContext.Provider
      value={{
        llmLogs,
        setLLMLogs,
        loading,
        fetchLogs,
        totalCount,
        currentPage,
        pageSize,
        setCurrentPage,
        setPageSize,
      }}
    >
      {children}
    </LLMLogsContext.Provider>
  );
};
export const useLLMLogs = () => {
  const context = useContext(LLMLogsContext);
  if (!context) {
    throw new Error("useLLMLogs must be used within an LLMLogsProvider");
  }
  return context;
};
