import { message } from "antd";
import { API_URLS } from "../pages/models/constant";

let globalLitellmHeaderName: string = "Authorization";

export interface Model {
  model_name: string;
  litellm_params: Object;
  model_info: Object | null;
}

export const userDailyActivityCall = async (
  accessToken?: String,
  startTime?: Date,
  endTime?: Date
  // page?: number = 1
) => {
  /**
   * Get daily user activity on proxy
   */
  try {
    // let url = proxyBaseUrl
    //   ? `${proxyBaseUrl}/user/daily/activity`
    //   : `/user/daily/activity`;
    // const queryParams = new URLSearchParams();
    // queryParams.append("start_date", startTime.toISOString());
    // queryParams.append("end_date", endTime.toISOString());
    // queryParams.append("page_size", "1000");
    // queryParams.append("page", page.toString());
    // const queryString = queryParams.toString();
    // if (queryString) {
    //   url += `?${queryString}`;
    // }

    // const response = await fetch(url, {
    //   method: "GET",
    //   headers: {
    //     [globalLitellmHeaderName]: `Bearer ${accessToken}`,
    //     "Content-Type": "application/json",
    //   },
    // });

    // if (!response.ok) {
    //   const errorData = await response.text();
    //   //   handleError(errorData);
    //   throw new Error("Network response was not ok : ", errorData);
    // }

    // const data = await response.json();
    // return data;
    return {
      results: [
        {
          date: "2025-06-01",
          metrics: {
            spend: 0.0,
            prompt_tokens: 0,
            completion_tokens: 0,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
            total_tokens: 0,
            successful_requests: 0,
            failed_requests: 0,
            api_requests: 0,
          },
          breakdown: {
            models: {},
            providers: {},
            agents: {},
            entities: {},
          },
        },
        {
          date: "2025-06-03",
          metrics: {
            spend: 0.01908,
            prompt_tokens: 120,
            completion_tokens: 2355,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
            total_tokens: 2475,
            successful_requests: 9,
            failed_requests: 1,
            api_requests: 10,
          },
          breakdown: {
            models: {
              "gpt-3.5-turbo": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 0,
                  failed_requests: 1,
                  api_requests: 1,
                },
                metadata: {},
              },
              "gpt-4.1": {
                metrics: {
                  spend: 0.01908,
                  prompt_tokens: 120,
                  completion_tokens: 2355,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 2475,
                  successful_requests: 9,
                  failed_requests: 0,
                  api_requests: 9,
                },
                metadata: {},
              },
            },
            providers: {
              "N/A": {
                metrics: {
                  spend: 0.0037839999999999996,
                  prompt_tokens: 16,
                  completion_tokens: 469,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 485,
                  successful_requests: 1,
                  failed_requests: 1,
                  api_requests: 2,
                },
                metadata: {},
              },
              openai: {
                metrics: {
                  spend: 0.015296,
                  prompt_tokens: 104,
                  completion_tokens: 1886,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 1990,
                  successful_requests: 8,
                  failed_requests: 0,
                  api_requests: 8,
                },
                metadata: {},
              },
            },
            agents: {
              "": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 0,
                  failed_requests: 1,
                  api_requests: 1,
                },
                metadata: {},
              },
              "234234": {
                metrics: {
                  spend: 0.01584,
                  prompt_tokens: 64,
                  completion_tokens: 1964,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 2028,
                  successful_requests: 4,
                  failed_requests: 0,
                  api_requests: 4,
                },
                metadata: {},
              },
              "23423456": {
                metrics: {
                  spend: 0.0032399999999999994,
                  prompt_tokens: 56,
                  completion_tokens: 391,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 447,
                  successful_requests: 5,
                  failed_requests: 0,
                  api_requests: 5,
                },
                metadata: {},
              },
            },
            entities: {
              sdfsd: {
                metrics: {
                  spend: 0.01908,
                  prompt_tokens: 120,
                  completion_tokens: 2355,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 2475,
                  successful_requests: 9,
                  failed_requests: 0,
                  api_requests: 9,
                },
                metadata: {},
              },
            },
          },
        },
        {
          date: "2025-06-04",
          metrics: {
            spend: 0.0048375,
            prompt_tokens: 78,
            completion_tokens: 1106,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
            total_tokens: 1184,
            successful_requests: 9,
            failed_requests: 6,
            api_requests: 15,
          },
          breakdown: {
            models: {
              "gpt-4o": {
                metrics: {
                  spend: 0.0031075000000000005,
                  prompt_tokens: 11,
                  completion_tokens: 308,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 319,
                  successful_requests: 1,
                  failed_requests: 0,
                  api_requests: 1,
                },
                metadata: {},
              },
              "gpt-4o123": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 6,
                  failed_requests: 6,
                  api_requests: 12,
                },
                metadata: {},
              },
              "llama3.2": {
                metrics: {
                  spend: 0.00173,
                  prompt_tokens: 67,
                  completion_tokens: 798,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 865,
                  successful_requests: 2,
                  failed_requests: 0,
                  api_requests: 2,
                },
                metadata: {},
              },
            },
            providers: {
              openai: {
                metrics: {
                  spend: 0.0031075000000000005,
                  prompt_tokens: 11,
                  completion_tokens: 308,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 319,
                  successful_requests: 1,
                  failed_requests: 0,
                  api_requests: 1,
                },
                metadata: {},
              },
              "N/A": {
                metrics: {
                  spend: 0.00173,
                  prompt_tokens: 67,
                  completion_tokens: 798,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 865,
                  successful_requests: 8,
                  failed_requests: 6,
                  api_requests: 14,
                },
                metadata: {},
              },
            },
            agents: {
              "23423456": {
                metrics: {
                  spend: 0.0048375,
                  prompt_tokens: 78,
                  completion_tokens: 1106,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 1184,
                  successful_requests: 9,
                  failed_requests: 0,
                  api_requests: 9,
                },
                metadata: {},
              },
              "": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 0,
                  failed_requests: 6,
                  api_requests: 6,
                },
                metadata: {},
              },
            },
            entities: {
              sdfsd: {
                metrics: {
                  spend: 0.0048375,
                  prompt_tokens: 78,
                  completion_tokens: 1106,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 1184,
                  successful_requests: 9,
                  failed_requests: 0,
                  api_requests: 9,
                },
                metadata: {},
              },
            },
          },
        },
        {
          date: "2025-06-05",
          metrics: {
            spend: 0.000176,
            prompt_tokens: 35,
            completion_tokens: 53,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
            total_tokens: 88,
            successful_requests: 8,
            failed_requests: 6,
            api_requests: 14,
          },
          breakdown: {
            models: {
              "llama-v3p1-8b-instruct": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 2,
                  failed_requests: 2,
                  api_requests: 4,
                },
                metadata: {},
              },
              "accounts/fireworks/models/llama-v3p1-8b-instruct": {
                metrics: {
                  spend: 0.000176,
                  prompt_tokens: 35,
                  completion_tokens: 53,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 88,
                  successful_requests: 4,
                  failed_requests: 2,
                  api_requests: 6,
                },
                metadata: {},
              },
              "llama3.1:8b": {
                metrics: {
                  spend: 0.0,
                  prompt_tokens: 0,
                  completion_tokens: 0,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 0,
                  successful_requests: 2,
                  failed_requests: 2,
                  api_requests: 4,
                },
                metadata: {},
              },
            },
            providers: {
              "N/A": {
                metrics: {
                  spend: 0.000176,
                  prompt_tokens: 35,
                  completion_tokens: 53,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 88,
                  successful_requests: 8,
                  failed_requests: 6,
                  api_requests: 14,
                },
                metadata: {},
              },
            },
            agents: {
              "": {
                metrics: {
                  spend: 5.2e-5,
                  prompt_tokens: 18,
                  completion_tokens: 8,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 26,
                  successful_requests: 1,
                  failed_requests: 6,
                  api_requests: 7,
                },
                metadata: {},
              },
              "23423456": {
                metrics: {
                  spend: 0.000124,
                  prompt_tokens: 17,
                  completion_tokens: 45,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 62,
                  successful_requests: 7,
                  failed_requests: 0,
                  api_requests: 7,
                },
                metadata: {},
              },
            },
            entities: {
              sdfsd: {
                metrics: {
                  spend: 0.000124,
                  prompt_tokens: 17,
                  completion_tokens: 45,
                  cache_read_input_tokens: 0,
                  cache_creation_input_tokens: 0,
                  total_tokens: 62,
                  successful_requests: 7,
                  failed_requests: 0,
                  api_requests: 7,
                },
                metadata: {},
              },
            },
          },
        },
        {
          date: "2025-06-08",
          metrics: {
            spend: 0.0,
            prompt_tokens: 0,
            completion_tokens: 0,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
            total_tokens: 0,
            successful_requests: 0,
            failed_requests: 0,
            api_requests: 0,
          },
          breakdown: {
            models: {},
            providers: {},
            agents: {},
            entities: {},
          },
        },
      ],
      metadata: {
        total_spend: 0.0240935,
        total_prompt_tokens: 233,
        total_completion_tokens: 3514,
        total_tokens: 3747,
        total_successful_requests: 26,
        total_failed_requests: 13,
        total_api_requests: 39,
      },
    };
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};

export const modelCreateCall = async (
  // accessToken: string,
  formValues: Model
) => {
  try {
    // const url = proxyBaseUrl ? `${proxyBaseUrl}/model/new` : `/model/new`;
    const url = API_URLS.ADD_MODEL;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...formValues,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      const errorMsg = errorData || "Network response was not ok";
      message.error(errorMsg);
      throw new Error(errorMsg);
    }

    const data = await response.json();
    console.log("API Response:", data);

    // Close any existing messages before showing new ones
    message.destroy();

    // Sequential success messages
    message.success(`Model ${formValues.model_name} created successfully`, 2);

    return data;
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};

export const credentialListCall = async (accessToken?: String) => {
  /**
   * Get all available teams on proxy
   */
  try {
    let url = `${API_URLS.CREDENTIALS}`;
    console.log("in credentialListCall");

    const response = await fetch(url, {
      method: "GET",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.log("errorData", errorData);
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log("/credentials API Response:", data);
    return data;
    // Handle success - you might want to update some state or UI based on the created key
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};

export const credentialCreateCall = async (
  // accessToken: string,
  formValues: Record<string, any> // Assuming formValues is an object
) => {
  try {
    console.log("Form Values in credentialCreateCall:", formValues); // Log the form values before making the API call
    if (formValues.metadata) {
      console.log("formValues.metadata:", formValues.metadata);
      // if there's an exception JSON.parse, show it in the message
      try {
        formValues.metadata = JSON.parse(formValues.metadata);
      } catch (error) {
        throw new Error("Failed to parse metadata: " + error);
      }
    }

    const url = `${API_URLS.ADD_CREDENTIAL}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...formValues, // Include formValues in the request body
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Error response from the server:", errorData);
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log("API Response:", data);
    return data;
    // Handle success - you might want to update some state or UI based on the created key
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};

export const credentialGetCall = async (
  credentialName: String | null,
  modelId: String | null,
  accessToken?: String
) => {
  try {
    // let url = proxyBaseUrl ? `${proxyBaseUrl}/credentials` : `/credentials`;
    let url = "/";

    if (credentialName) {
      url += `/by_name/${credentialName}`;
    } else if (modelId) {
      url += `/by_model/${modelId}`;
    }

    console.log("in credentialListCall");

    const response = await fetch(url, {
      method: "GET",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Error response from the server:", errorData);
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log("/credentials API Response:", data);
    return data;
    // Handle success - you might want to update some state or UI based on the created key
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};

export const credentialDeleteCall = async (
  // accessToken: String,
  credentialName: String
) => {
  try {
    const url = `${API_URLS.UPDATE_CREDENTIAL(credentialName)}`;
    console.log("in credentialDeleteCall:", credentialName);
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error("Network response was not ok");
    }
    const data = await response.json();
    console.log(data);
    return data;
    // Handle success - you might want to update some state or UI based on the created key
  } catch (error) {
    console.error("Failed to delete key:", error);
    throw error;
  }
};

export const credentialUpdateCall = async (
  // accessToken: string,
  credentialName: string,
  formValues: Record<string, any> // Assuming formValues is an object
) => {
  try {
    console.log("Form Values in credentialUpdateCall:", formValues); // Log the form values before making the API call
    if (formValues.metadata) {
      console.log("formValues.metadata:", formValues.metadata);
      // if there's an exception JSON.parse, show it in the message
      try {
        formValues.metadata = JSON.parse(formValues.metadata);
      } catch (error) {
        throw new Error("Failed to parse metadata: " + error);
      }
    }

    const url = `${API_URLS.UPDATE_CREDENTIAL(credentialName)}`;

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        // [globalLitellmHeaderName]: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...formValues,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Error response from the server:", errorData);
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log("API Response:", data);
    return data;
    // Handle success - you might want to update some state or UI based on the created key
  } catch (error) {
    console.error("Failed to create key:", error);
    throw error;
  }
};
