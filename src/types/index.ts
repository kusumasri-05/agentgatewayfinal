// Types for the application

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive" | "error";
  createdAt: string;
  totalCalls: number;
  avgTokens: number;
  avgCost: number;
  errorRate: number;
}

export interface Session {
  id: string;
  startTime: string;
  endTime: string;
  duration: number;
  status: "completed" | "failed" | "in-progress";
  cost: number;
  errorRate: number;
  latency: number;
  userFeedback?: number;
  agentId?: string;
  agentName?: string;
}

export interface Event {
  id: string;
  sessionId: string;
  timestamp: string;
  type: "llm-call" | "tool-usage" | "error" | "decision" | "user-input";
  status: "success" | "warning" | "error";
  details: {
    name?: string;
    duration?: number;
    tokens?: number;
    cost?: number;
    message?: string;
    error?: string;
    toolName?: string;
    toolInput?: string;
    toolOutput?: string;
  };
}

export interface MetricData {
  label: string;
  value: any;
  tipTitle?: string;
  change?: number;
  changeType?: "increase" | "decrease";
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
  }[];
}

// export interface LLMLog {
//   request_id: string;
//   call_type: string;
//   api_key: string;
//   spend: number;
//   total_tokens: number;
//   prompt_tokens: number;
//   completion_tokens: number;
//   startTime: string;
//   endTime: string;
//   completionStartTime: string;
//   model: string;
//   model_id: string;
//   model_group: string;
//   custom_llm_provider: string;
//   api_base: string;
//   user: string;
//   metadata?: {
//     usage_object: {
//       total_tokens: number;
//       prompt_tokens: number;
//       completion_tokens: number;
//       prompt_tokens_details: {
//         audio_tokens: number;
//         cached_tokens: number;
//       };
//       completion_tokens_details: {
//         audio_tokens: number;
//         reasoning_tokens: number;
//         accepted_prediction_tokens: number;
//         rejected_prediction_tokens: number;
//       };
//     };
//     user_api_key: string;
//     user_api_key_alias: string;
//     requester_ip_address: string;
//   };
//   cache_hit: string;
//   cache_key: string;
//   session_id: string;
//   messages: Array<{
//     role: string;
//     content: string;
//   }>;
//   response: string;
//   status?: string;
// }

// chatRecord.ts

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface LLMLog {
  id: number;
  model: string;
  app_id: string | null;
  provider: string;
  request_id: string;
  team_id: string | null;
  session_id: string | null;
  messages: Message[];
  temperature: number | null;
  agent: string | null;
  user_id: string | null;
  tenant_id: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
  cost: number | null;
  response: string | null;
  timestamp: string; // ISO string
  processing_time_ms: number;
  status: "success" | "error";
  error_message: string | null;
  error_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface SpendMetrics {
  spend: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  api_requests: number;
  successful_requests: number;
  failed_requests: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
}

export interface DailyData {
  date: string;
  metrics: SpendMetrics;
  breakdown: BreakdownMetrics;
}

export interface BreakdownMetrics {
  models: { [key: string]: MetricWithMetadata };
  providers: { [key: string]: MetricWithMetadata };
  api_keys: { [key: string]: KeyMetricWithMetadata };
}

export interface MetricWithMetadata {
  metrics: SpendMetrics;
  metadata: object;
}

export interface KeyMetricWithMetadata {
  metrics: SpendMetrics;
  metadata: {
    key_alias: string | null;
    team_id?: string | null;
  };
}

export interface ModelActivityData {
  label: string;
  total_requests: number;
  total_successful_requests: number;
  total_failed_requests: number;
  total_cache_read_input_tokens: number;
  total_cache_creation_input_tokens: number;
  total_tokens: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_spend: number;
  daily_data: {
    date: string;
    metrics: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
      api_requests: number;
      spend: number;
      successful_requests: number;
      failed_requests: number;
      cache_read_input_tokens: number;
      cache_creation_input_tokens: number;
    };
  }[];
}

export interface KeyMetadata {
  key_alias: string | null;
  team_id: string | null;
}

export interface EntityMetadata {
  alias: string;
  id: string;
}

export interface EntityMetricWithMetadata {
  metrics: SpendMetrics;
  metadata: EntityMetadata;
}

export interface MetricWithMetadata {
  metrics: SpendMetrics;
  metadata: object;
}

export interface BreakdownMetrics {
  models: { [key: string]: MetricWithMetadata };
  providers: { [key: string]: MetricWithMetadata };
  api_keys: { [key: string]: KeyMetricWithMetadata };
}

export interface Model {
  model_name: string;
  litellm_params: Object;
  model_info: Object | null;
}

export interface CredentialItem {
  credential_name: string;
  credential_values: any;
  credential_info: {
    custom_llm_provider?: string;
    description?: string;
    required?: boolean;
  };
}

export interface CredentialsResponse {
  credentials: CredentialItem[];
}
