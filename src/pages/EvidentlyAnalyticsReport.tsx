import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { instances } from "../api/instances";

const AnalyticsReport: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // fetch(`${instances.report.baseUrl}/report`)
    fetch(`${instances.report.baseUrl}/api/report/${jobId}`)
      .then((res) => res.text())
      .then((htmlContent) => {
        const blob = new Blob([htmlContent], { type: "text/html" });
        const url = URL.createObjectURL(blob);

        if (iframeRef.current) {
          iframeRef.current.src = url;
        }
      });
  }, []);

  // Handler for iframe load event
  const handleIframeLoad = () => {
    setLoading(false);
  };

  return (
    <div className="relative w-full h-[calc(100vh-100px)] bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Breadcrumb Nav */}
      <nav className="mb-4 px-6 pt-4 text-sm text-gray-500 font-medium">
        <Link to="/analytics" className="text-blue-600 hover:underline transition">
          Evaluation
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-800">Report</span>
      </nav>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm">
          <div className="flex flex-col items-center">
            <div className="animate-spin h-6 w-6 border-t-2 border-b-2 border-gray-500 rounded-full mb-2" />
            <span className="text-sm text-gray-600">Loading report...</span>
          </div>
        </div>
      )}

      {/* Iframe */}
      <iframe
        ref={iframeRef}
        title="Report Viewer"
        className="w-full h-full border border-gray-200 rounded-b-xl"
        onLoad={handleIframeLoad}
      />
    </div>

  );
}

export default AnalyticsReport;