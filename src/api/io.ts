import axios from "axios";
import { instances } from "./instances";

// Create axios instance with default config
const api = axios.create({
  baseURL: "/api",
  timeout: 300000,
  headers: { "Content-Type": "application/json" },
});

// ==== Token Management ====
let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/**
 * Get tenant from domain name
 * @returns {string} The tenant name
 */
const getTenantFromDomain = () => {
  const hostname = window.location.hostname;
  // Remove any port number if present
  const domain = hostname?.replace(/^https?:\/\//, "")?.split(":")[0];
  // Split by dots and get the first part (subdomain)
  const parts = domain.split(".");
  // Get the first part and remove any '-dev' or similar suffixes
  const tenant = parts[0].split("-")[0];
  return tenant;
};

/**
 * Set the access token for authenticated requests.
 * @param {string} token
 */
export interface SetAccessToken {
  (token: string | null): void;
}

export const setAccessToken: SetAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => {
  return accessToken;
};

/**
 * Set a custom handler for 401 Unauthorized errors.
 * @param {Function} handler
 */
export interface UnauthorizedHandler {
  (): void;
}

export interface SetUnauthorizedHandler {
  (handler: UnauthorizedHandler): void;
}

export const setUnauthorizedHandler: SetUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// ==== Interceptors ====
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
      config.headers["x-tenant"] =
        getTenantFromDomain() === "localhost"
          ? "aifabric"
          : getTenantFromDomain();
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof onUnauthorized === "function"
    ) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

const getServiceBaseURL = (service: any) => {
  switch (service) {
    case "main":
      return instances.api;
    case "tenant":
      return instances.tenants.baseUrl;
    case "auth":
      return instances.auth.baseUrl;
    case "docai":
      return instances.docAI.baseUrl;
    case "tenantMgt":
      return instances.tenantMgt.baseUrl;
    case "report":
      return instances.report.baseUrl;
    case "liteLLM":
      return instances.liteLLM.baseUrl;
    case 'agentRegistry':
      return instances.agentRegistry.baseUrl;
    case "guardrails":
      return instances.guardrails.baseUrl;
    default:
      return instances.api;
  }
};

// ==== Unified API Request ====
/**
 * @param {Object} config - Axios request config
 * @returns {Promise<any>}
 */
export const io = async (config: any) => {
  try {
    const baseURL = getServiceBaseURL(config.service);
    const response = await api.request({ baseURL: baseURL, ...config });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ==== Convenience Methods ====
export const get = (service: any, url: any, params: any = {}) =>
  io({ service, method: "GET", url, params });
export const post = (service: any, url: any, data: any) =>
  io({ service, method: "POST", url, data });
export const patch = (service: any, url: any, data: any) =>
  io({ service, method: "PATCH", url, data });
export const del = (service: any, url: any) =>
  io({ service, method: "DELETE", url });

export default api;
