import React, { useState } from 'react';
import { Calendar, RefreshCw } from 'lucide-react';
import Chart from '../components/dashboard/Chart';
import { 
  mockLatencyChartData, 
  mockCostChartData, 
  mockErrorRateChartData,
  generateLatencyChartData,
  generateCostChartData,
  generateErrorRateChartData,
} from '../data/mockData';

const Analytics: React.FC = () => {
  const [latencyData, setLatencyData] = useState(mockLatencyChartData);
  const [costData, setCostData] = useState(mockCostChartData);
  const [errorData, setErrorData] = useState(mockErrorRateChartData);
  const [refreshing, setRefreshing] = useState(false);
  
  const refreshData = () => {
    setRefreshing(true);
    
    // Simulate data refresh
    setTimeout(() => {
      setLatencyData(generateLatencyChartData());
      setCostData(generateCostChartData());
      setErrorData(generateErrorRateChartData());
      setRefreshing(false);
    }, 800);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center">
        <div>
          <h1 className="font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Monitor and analyze your agent's performance metrics</p>
        </div>
        
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar size={16} className="text-gray-400" />
            </div>
            <select className="input pl-10 py-1.5 text-sm pr-10">
              <option>Last 7 days</option>
              <option>Last 14 days</option>
              <option>Last 30 days</option>
              <option>Custom range</option>
            </select>
          </div>
          
          <button 
            className="btn-secondary text-sm flex items-center"
            onClick={refreshData}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
      
      {/* Key metrics charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <Chart title="Latency Over Time (ms)" data={latencyData} />
        </div>
        
        <div className="card">
          <Chart title="Daily Cost ($)" data={costData} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <Chart title="Error Rate (%)" data={errorData} />
        </div>
        
        <div className="card">
          <h3 className="font-medium text-gray-700 mb-4">Model Usage Distribution</h3>
          <div className="bg-gray-100 p-8 rounded-md flex items-center justify-center">
            <p className="text-gray-500">Advanced charts coming soon</p>
          </div>
        </div>
      </div>
      
      {/* Advanced analytics */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Advanced Analytics</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="font-medium text-gray-700 mb-4">Token Usage</h3>
            <div className="bg-gray-100 p-8 rounded-md flex items-center justify-center">
              <p className="text-gray-500">Coming soon</p>
            </div>
          </div>
          
          <div className="card">
            <h3 className="font-medium text-gray-700 mb-4">User Feedback</h3>
            <div className="bg-gray-100 p-8 rounded-md flex items-center justify-center">
              <p className="text-gray-500">Coming soon</p>
            </div>
          </div>
          
          <div className="card">
            <h3 className="font-medium text-gray-700 mb-4">Performance by Agent</h3>
            <div className="bg-gray-100 p-8 rounded-md flex items-center justify-center">
              <p className="text-gray-500">Coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;