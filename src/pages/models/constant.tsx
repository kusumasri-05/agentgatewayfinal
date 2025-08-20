export const API_URLS = {
  MODEL_PROVIDERS: "/model-providers/",
  CONFIGURED_MODELS: "https://aifabric-litellm.covasant.io/v2/models",
  ADD_MODEL: "https://aifabric-litellm.covasant.io/tenant/model/new",
  UPDATE_MODEL: (id: any) =>
    `https://aifabric-litellm.covasant.io/model/${id}/update`,
  DELETE_MODEL: "https://aifabric-litellm.covasant.io/model/delete",
  CREDENTIALS: "https://aifabric-litellm.covasant.io/credentials",
  ADD_CREDENTIAL: "https://aifabric-litellm.covasant.io/credentials",
  UPDATE_CREDENTIAL: (credential_name: any) =>
    `https://aifabric-litellm.covasant.io/credentials/${credential_name}`,
};

export const Header_config = {
  "Content-Type": "application/json",
  // "x-litellm-api-key": import.meta.env.VITE_LITE_LLM_KEY,
};
