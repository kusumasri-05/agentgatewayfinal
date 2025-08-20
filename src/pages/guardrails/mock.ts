export const guardrailsMockData = {
  overall: {
    total_count: 150,
    success_count: 120,
    error_count: 30,
    success_rate: 0.8,
    avg_duration_ms: 230,
    severity_breakdown: {
      low: 10,
      medium: 15,
      high: 5,
    },
  },
  timeseries: [
    {
      date: "2025-07-01",
      by_validation_type: {
        pii_check: {
          count: 50,
          success_count: 45,
          error_count: 5,
          avg_duration_ms: 200,
        },
        toxicity_check: {
          count: 30,
          success_count: 25,
          error_count: 5,
          avg_duration_ms: 250,
        },
        faithfulness_check: {
          count: 20,
          success_count: 15,
          error_count: 5,
          avg_duration_ms: 220,
        },
      },
    },
    {
      date: "2025-07-02",
      by_validation_type: {
        pii_check: {
          count: 25,
          success_count: 20,
          error_count: 5,
          avg_duration_ms: 210,
        },
        toxicity_check: {
          count: 15,
          success_count: 10,
          error_count: 5,
          avg_duration_ms: 260,
        },
        faithfulness_check: {
          count: 10,
          success_count: 10,
          error_count: 0,
          avg_duration_ms: 240,
        },
      },
    },
    {
      date: "2025-07-03",
      by_validation_type: {
        pii_check: {
          count: 10,
          success_count: 10,
          error_count: 0,
          avg_duration_ms: 220,
        },
        toxicity_check: {
          count: 5,
          success_count: 5,
          error_count: 0,
          avg_duration_ms: 245,
        },
        faithfulness_check: {
          count: 5,
          success_count: 5,
          error_count: 0,
          avg_duration_ms: 260,
        },
      },
    },
  ],
};
