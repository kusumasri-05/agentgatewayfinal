import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { format } from "date-fns";

// Helper: Convert Python-style JSON string to valid JSON
const formatPythonLikeJson = (rawData: string) => {
  try {
    const fixedJson = rawData
      .replace(/'/g, '"')
      .replace(/\bNone\b/g, "null")
      .replace(/\bTrue\b/g, "true")
      .replace(/\bFalse\b/g, "false");

    const parsed = JSON.parse(fixedJson);
    return JSON.stringify(parsed, null, 2);
  } catch (e) {
    return rawData; // fallback: return original if parsing fails
  }
};

const LLMLogDetail: React.FC = () => {
  const { logId } = useParams<{ logId: string }>();
  const location = useLocation();
  const [log, setLog] = useState<any>(location.state?.log ?? null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [loading, setLoading] = useState(!log);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!log && logId) {
      setError("Failed to fetch log data.");
      setLoading(false);
    }
  }, [log]);

  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch {
      // optionally handle clipboard errors here
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900">Log not found</h2>
        <p className="mt-2 text-gray-500">
          The log entry you're looking for doesn't exist.
        </p>
        <Link to="/ll-mlogs" className="mt-4 inline-block btn-primary">
          Back to Logs
        </Link>
      </div>
    );
  }

  const requestData = {
    model: log.model,
    messages: log.messages,
  };

  const formattedResponseData = useMemo(() => {
    if (typeof log.response === "string") {
      return formatPythonLikeJson(log.response);
    }
    try {
      return JSON.stringify(log.response, null, 2);
    } catch {
      return String(log.response);
    }
  }, [log.response]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-2 mt-2">
        <Link to="/ll-mlogs" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-bold text-gray-900 text-2xl">Request Details</h1>
      </div>

      {/* Request Info */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Request Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Request ID
                </dt>
                <dd className="mt-1 text-sm text-gray-900">{log.request_id}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Model</dt>
                <dd className="mt-1 text-sm text-gray-900">{log.model}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Provider</dt>
                <dd className="mt-1 text-sm text-gray-900">{log.provider}</dd>
              </div>
            </dl>
          </div>

          <div>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      (log.status ?? "success") === "success"
                        ? "bg-success-50 text-success-600"
                        : "bg-error-50 text-error-600"
                    }`}
                  >
                    {log.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Timestamp</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {format(new Date(log.timestamp), "MMM dd, yyyy HH:mm:ss")}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Latency</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {log.processing_time_ms} ms
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Tokens</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  Prompt: {log.prompt_tokens}
                  <br />
                  Completion: {log.completion_tokens}
                  <br />
                  Total: {log.total_tokens}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Cost</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {log.cost === null ? "-" : `${log.cost.toFixed(6)}`}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Session ID
                </dt>
                {/* <dd className="mt-1 text-sm text-gray-900">{log.session_id}</dd> */}
                <dd className="mt-1 text-sm text-gray-900">
                  {log.log_metadata.session_id}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Request / Response */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Request */}
        <div className="card bg-gray-900">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-white">Request</h2>
            <button
              onClick={() =>
                copyToClipboard(JSON.stringify(requestData, null, 2), "request")
              }
              className="text-gray-300 hover:text-white"
              aria-label="Copy request JSON"
            >
              {copiedSection === "request" ? (
                <Check size={20} />
              ) : (
                <Copy size={20} />
              )}
            </button>
          </div>
          <pre className="bg-gray-800 rounded-lg p-4 text-sm font-mono text-gray-300 overflow-x-auto whitespace-pre">
            <code>{JSON.stringify(requestData, null, 2)}</code>
          </pre>
        </div>

        {/* Response */}
        <div className="card bg-gray-900">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-white">Response</h2>
            <button
              onClick={() => copyToClipboard(formattedResponseData, "response")}
              className="text-gray-300 hover:text-white"
              aria-label="Copy response JSON"
            >
              {copiedSection === "response" ? (
                <Check size={20} />
              ) : (
                <Copy size={20} />
              )}
            </button>
          </div>
          <pre className="bg-gray-800 rounded-lg p-4 text-sm font-mono text-gray-300 overflow-x-auto whitespace-pre-wrap">
            <code>{formattedResponseData}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

export default LLMLogDetail;
