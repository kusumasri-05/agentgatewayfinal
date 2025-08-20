import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, AlertCircle, DollarSign } from 'lucide-react';
import { Alert } from '../../types';
import { format, formatDistanceToNow } from 'date-fns';

interface AlertsListProps {
  alerts: Alert[];
  limit?: number;
}

const AlertsList: React.FC<AlertsListProps> = ({ alerts, limit }) => {
  const displayAlerts = limit ? alerts.slice(0, limit) : alerts;
  
  const getAlertIcon = (type: Alert['type'], severity: Alert['severity']) => {
    const colorClass = severity === 'critical' 
      ? 'text-error-500' 
      : severity === 'warning' 
        ? 'text-warning-500' 
        : 'text-primary-500';
    
    switch (type) {
      case 'latency':
        return <Clock className={`h-5 w-5 ${colorClass}`} />;
      case 'error':
        return <AlertTriangle className={`h-5 w-5 ${colorClass}`} />;
      case 'cost':
        return <DollarSign className={`h-5 w-5 ${colorClass}`} />;
      default:
        return <AlertCircle className={`h-5 w-5 ${colorClass}`} />;
    }
  };
  
  const getRelativeTime = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };
  
  return (
    <div className="card animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium text-gray-700">Recent Alerts</h3>
        <Link to="/alerts" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View all
        </Link>
      </div>
      
      <div className="space-y-4">
        {displayAlerts.length > 0 ? (
          displayAlerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`flex items-start p-3 rounded-md ${
                alert.isRead ? 'bg-white' : 'bg-primary-50'
              } ${!alert.isRead ? 'border-l-4 border-l-primary-500' : ''}`}
            >
              <div className="flex-shrink-0 mr-3">
                {getAlertIcon(alert.type, alert.severity)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                <div className="flex items-center mt-1">
                  <p className="text-xs text-gray-500">{getRelativeTime(alert.timestamp)}</p>
                  {alert.sessionId && (
                    <>
                      <span className="mx-1 text-gray-300">•</span>
                      <Link 
                        to={`/sessions/${alert.sessionId}`} 
                        className="text-xs text-primary-600 hover:text-primary-700"
                      >
                        View session
                      </Link>
                    </>
                  )}
                </div>
              </div>
              {!alert.isRead && (
                <div className="flex-shrink-0 ml-2">
                  <span className="h-2 w-2 rounded-full bg-primary-500"></span>
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">No alerts to display</p>
        )}
      </div>
    </div>
  );
};

export default AlertsList;