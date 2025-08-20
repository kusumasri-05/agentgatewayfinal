import React from "react";

interface RegoOutputProps {
  convertToRego: () => string;
  savePoliciesToServer: () => void;
  hasUnsavedChanges: boolean;
  Loading: boolean;
}

const RegoOutput: React.FC<RegoOutputProps> = ({
  convertToRego,
  savePoliciesToServer,
  hasUnsavedChanges,
  Loading,
}) => {
  return (
    <div className="w-2/5 p-4 overflow-y-auto bg-gray-50 no-scrollbar">
      <h3 className="text-center text-lg font-semibold mb-2">Generated Rego</h3>
      <pre className="bg-white p-4 text-sm rounded max-h-[60vh] overflow-auto whitespace-pre-wrap">
        {convertToRego()}
      </pre>
      <div className="text-center mt-4">
        <button
          onClick={savePoliciesToServer}
          disabled={!hasUnsavedChanges || Loading}
          className={`px-4 py-2 rounded text-white ${
            hasUnsavedChanges ? "bg-green-600 hover:bg-green-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {Loading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default RegoOutput;
