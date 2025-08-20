import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  AlertTriangle, 
  ChevronDown,
  ChevronUp,
  DownloadCloud,
  MessageSquare,
} from 'lucide-react';
import { mockSessions, generateMockEventsForSession } from '../data/mockData';
import { Session, Event } from '../types';
import { format } from 'date-fns';
import EventTimeline from '../components/sessions/EventTimeline';

const SessionDetail: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<Session | undefined>();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'timeline' | 'chat'>('timeline');
  
  useEffect(() => {
    if (sessionId) {
      // Simulate data fetching delay
      setTimeout(() => {
        const foundSession = mockSessions.find(s => s.id === sessionId);
        setSession(foundSession);
        if (foundSession) {
          const sessionEvents = generateMockEventsForSession(foundSession.id, 10);
          setEvents(sessionEvents);
        }
        setLoading(false);
      }, 500);
    }
  }, [sessionId]);
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-primary-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }
  
  if (!session) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900">Session not found</h2>
        <p className="mt-2 text-gray-500">The session you're looking for doesn't exist or has been removed.</p>
        <Link to="/sessions" className="mt-4 inline-block btn-primary">
          Back to Sessions
        </Link>
      </div>
    );
  }
  
  const getStatusColor = (status: Session['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-success-500';
      case 'failed':
        return 'bg-error-500';
      case 'in-progress':
        return 'bg-primary-500';
      default:
        return 'bg-gray-500';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center space-x-2">
        <Link to="/sessions" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-bold text-gray-900">Session Details</h1>
      </div>
      
      {/* Session summary */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div className="flex items-center">
            <div className={`h-3 w-3 rounded-full ${getStatusColor(session.status)} mr-2`}></div>
            <h2 className="text-xl font-semibold text-gray-900">{session.id}</h2>
          </div>
          <div className="mt-3 md:mt-0 flex space-x-3">
            <button className="btn-secondary text-sm flex items-center">
              <DownloadCloud size={16} className="mr-2" />
              Export
            </button>
            <button className="btn-primary text-sm">Replay Session</button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 mb-1">
              <Clock size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Duration</span>
            </div>
            <p className="text-lg font-medium text-gray-900">{session.duration} sec</p>
            <p className="text-sm text-gray-500 mt-1">
              {format(new Date(session.startTime), 'MMM dd, yyyy HH:mm:ss')}
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 mb-1">
              <Clock size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Avg Latency</span>
            </div>
            <p className="text-lg font-medium text-gray-900">{session.latency} ms</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 mb-1">
              <DollarSign size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Cost</span>
            </div>
            <p className="text-lg font-medium text-gray-900">${session.cost.toFixed(3)}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center text-gray-500 mb-1">
              <AlertTriangle size={16} className="mr-2" />
              <span className="text-xs font-medium uppercase">Error Rate</span>
            </div>
            <p className="text-lg font-medium text-gray-900">{(session.errorRate * 100).toFixed(1)}%</p>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`py-4 px-1 text-sm font-medium border-b-2 transition-colors duration-150 ${
              activeTab === 'timeline' 
                ? 'border-primary-500 text-primary-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Event Timeline
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`py-4 px-1 text-sm font-medium border-b-2 transition-colors duration-150 ${
              activeTab === 'chat' 
                ? 'border-primary-500 text-primary-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Chat Log
          </button>
        </div>
      </div>
      
      {/* Tab content */}
      <div>
        {activeTab === 'timeline' ? (
          <div>
            <EventTimeline events={events} />
          </div>
        ) : (
          <div className="card">
            <div className="space-y-4">
              {events
                .filter(event => ['llm-call', 'user-input'].includes(event.type))
                .map((event, index) => (
                  <div 
                    key={event.id} 
                    className={`flex ${event.type === 'user-input' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[80%] rounded-lg p-3 ${
                        event.type === 'user-input' 
                          ? 'bg-primary-500 text-white' 
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="text-sm">{event.details.message}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {format(new Date(event.timestamp), 'HH:mm:ss')}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionDetail;