import React from "react";
import { Card } from "@tremor/react";

const CardShimmer = () => {
  return (
    <Card className="min-h-[200px] animate-pulse flex flex-col justify-between app-card">
      <div className="flex flex-col h-full">
        <div className="mb-2 flex items-center">
          <div
            className="rounded-full flex items-center justify-center bg-gray-200"
            style={{ width: 36, height: 36 }}
          ></div>
          <div className="flex flex-col justify-center flex-grow ml-3">
            <div className="mb-1">
              <div
                className="bg-gray-200 rounded"
                style={{ height: 18, width: "70%" }}
              ></div>
            </div>
            <div>
              <div
                className="bg-gray-100 rounded"
                style={{ height: 12, width: "40%" }}
              ></div>
            </div>
          </div>
        </div>
        <div className="flex-grow">
          <div
            className="bg-gray-100 rounded mb-1"
            style={{ height: 12, width: "100%" }}
          ></div>
          <div
            className="bg-gray-100 rounded mb-1"
            style={{ height: 12, width: "80%" }}
          ></div>
          <div
            className="bg-gray-100 rounded"
            style={{ height: 12, width: "50%" }}
          ></div>
        </div>
      </div>
    </Card>
  );
};

export default CardShimmer;