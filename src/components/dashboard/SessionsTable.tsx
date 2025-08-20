import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Clock } from 'lucide-react';
import { Session } from '../../types';
import { format } from 'date-fns';

interface SessionsTableProps {
  sessions: Session[];
  limit?: number;
}

const SessionsTable: React.FC<SessionsTableProps> = ({ sessions, limit }) => {
  const displaySessions = limit ? sessions.slice(0, limit) : sessions;
  
  const formatDuration = (duration: number) => {
    if (duration < 60) {
      return `${duration} sec`;
    }
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}m ${seconds}s`;
  };
  
  const getStatusBadge = (status: Session['status']) => {
    switch (status) {
      case 'completed':
        return <span className="badge badge-success">Completed</span>;
      case 'failed':
        return <span className="badge badge-error">Failed</span>;
      case 'in-progress':
        return (
          <span className="badge bg-primary-50 text-primary-600 inline-flex items-center">
            <Clock size={12} className="mr-1 animate-pulse-slow" />
            In Progress
          </span>
        );
      default:
        return null;
    }
  };
  
  return (
    <div className="card overflow-hidden animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium text-gray-700">Recent Sessions</h3>
        <Link to="/sessions" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View all
        </Link>
      </div>
      
      <div className="overflow-x-auto -mx-6 px-6">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session ID</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Latency</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {displaySessions.map((session) => (
              <tr key={session.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{session.id}</td>
                <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                  {format(new Date(session.startTime), 'MMM dd, HH:mm')}
                </td>
                <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDuration(session.duration)}
                </td>
                <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                  {session.latency} ms
                </td>
                <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${session.cost.toFixed(3)}
                </td>
                <td className="px-3 py-4 whitespace-nowrap">
                  {getStatusBadge(session.status)}
                </td>
                <td className="px-3 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link 
                    to={`/sessions/${session.id}`}
                    className="text-primary-600 hover:text-primary-700 inline-flex items-center"
                  >
                    View <ExternalLink size={14} className="ml-1" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SessionsTable;