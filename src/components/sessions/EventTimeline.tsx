import React, { useState } from 'react';
import { 
  MessageSquare, 
  Database, 
  AlertTriangle, 
  ChevronRight, 
  BrainCircuit,
  User,
} from 'lucide-react';
import { Event } from '../../types';
import { format } from 'date-fns';

interface EventTimelineProps {
  events: Event[];
}

const EventTimeline: React.FC<EventTimelineProps> = ({ events }) => {
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  
  const toggleEvent = (eventId: string) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };
  
  const getEventIcon = (event: Event) => {
    const colorClass = event.status === 'error' 
      ? 'text-error-500' 
      : event.status === 'warning' 
        ? 'text-warning-500' 
        : 'text-primary-500';
    
    switch (event.type) {
      case 'llm-call':
        return <MessageSquare className={`h-5 w-5 ${colorClass}`} />;
      case 'tool-usage':
        return <Database className={`h-5 w-5 ${colorClass}`} />;
      case 'error':
        return <AlertTriangle className={`h-5 w-5 text-error-500`} />;
      case 'decision':
        return <BrainCircuit className={`h-5 w-5 ${colorClass}`} />;
      case 'user-input':
        return <User className={`h-5 w-5 ${colorClass}`} />;
      default:
        return null;
    }
  };
  
  const getEventTitle = (event: Event) => {
    switch (event.type) {
      case 'llm-call':
        return `LLM Call ${event.details.name ? `(${event.details.name})` : ''}`;
      case 'tool-usage':
        return `Tool Usage ${event.details.toolName ? `(${event.details.toolName})` : ''}`;
      case 'error':
        return 'Error';
      case 'decision':
        return 'Agent Decision';
      case 'user-input':
        return 'User Input';
      default:
        return 'Event';
    }
  };
  
  const formatTime = (timestamp: string) => {
    return format(new Date(timestamp), 'HH:mm:ss');
  };
  
  return (
    <div className="mt-4 space-y-4">
      {events.map((event) => (
        <div 
          key={event.id} 
          className={`border rounded-lg transition-all duration-200 ${
            event.status === 'error' 
              ? 'border-error-200 bg-error-50' 
              : event.status === 'warning' 
                ? 'border-warning-200 bg-warning-50' 
                : 'border-gray-200 bg-white'
          }`}
        >
          <div 
            className="p-4 flex items-start cursor-pointer"
            onClick={() => toggleEvent(event.id)}
          >
            <div className="flex-shrink-0 mr-3">
              {getEventIcon(event)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-medium text-gray-900">{getEventTitle(event)}</h4>
                <div className="flex items-center space-x-3">
                  {event.details.duration && (
                    <span className="text-xs text-gray-500">{event.details.duration}ms</span>
                  )}
                  <span className="text-xs text-gray-500">{formatTime(event.timestamp)}</span>
                  <ChevronRight 
                    className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                      expandedEvents.has(event.id) ? 'transform rotate-90' : ''
                    }`} 
                  />
                </div>
              </div>
              {event.details.message && (
                <p className="text-sm text-gray-500 mt-1 truncate">{event.details.message}</p>
              )}
            </div>
          </div>
          
          {expandedEvents.has(event.id) && (
            <div className="px-4 pb-4 pt-2 border-t border-gray-200 animate-fade-in">
              {event.type === 'llm-call' && (
                <div className="space-y-3">
                  {event.details.message && (
                    <div>
                      <h5 className="text-xs font-medium text-gray-500 mb-1">Prompt</h5>
                      <div className="bg-gray-50 p-3 rounded text-sm text-gray-700 whitespace-pre-wrap">
                        {event.details.message}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-3">
                    {event.details.tokens && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-500 mb-1">Tokens</h5>
                        <p className="text-sm text-gray-900">{event.details.tokens}</p>
                      </div>
                    )}
                    {event.details.cost && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-500 mb-1">Cost</h5>
                        <p className="text-sm text-gray-900">${event.details.cost.toFixed(4)}</p>
                      </div>
                    )}
                    {event.details.duration && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-500 mb-1">Duration</h5>
                        <p className="text-sm text-gray-900">{event.details.duration}ms</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {event.type === 'tool-usage' && (
                <div className="space-y-3">
                  {event.details.toolInput && (
                    <div>
                      <h5 className="text-xs font-medium text-gray-500 mb-1">Input</h5>
                      <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                        {event.details.toolInput}
                      </div>
                    </div>
                  )}
                  {event.details.toolOutput && (
                    <div>
                      <h5 className="text-xs font-medium text-gray-500 mb-1">Output</h5>
                      <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                        {event.details.toolOutput}
                      </div>
                    </div>
                  )}
                  {event.details.duration && (
                    <div>
                      <h5 className="text-xs font-medium text-gray-500 mb-1">Duration</h5>
                      <p className="text-sm text-gray-900">{event.details.duration}ms</p>
                    </div>
                  )}
                </div>
              )}
              
              {event.type === 'error' && (
                <div>
                  <h5 className="text-xs font-medium text-gray-500 mb-1">Error Details</h5>
                  <div className="bg-error-50 p-3 rounded text-sm text-error-700 font-mono">
                    {event.details.error}
                  </div>
                </div>
              )}
              
              {(event.type === 'decision' || event.type === 'user-input') && (
                <div>
                  <h5 className="text-xs font-medium text-gray-500 mb-1">Details</h5>
                  <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                    {event.details.message}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default EventTimeline;