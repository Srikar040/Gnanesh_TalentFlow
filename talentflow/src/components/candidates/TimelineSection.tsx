import React from 'react';
import { TimelineEvent, Candidate } from '../../types';
import './TimelineSection.css';

interface TimelineSectionProps {
  timeline: TimelineEvent[];
  candidate: Candidate;
}

const TimelineSection: React.FC<TimelineSectionProps> = ({ 
  timeline, 
  candidate 
}) => {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'applied':
        return '📄';
      case 'stage_change':
        return '🔄';
      case 'note_added':
        return '📝';
      case 'reviewed':
        return '👀';
      case 'interview':
        return '💼';
      default:
        return '⚡';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'applied':
        return '#3b82f6';
      case 'stage_change':
        return '#8b5cf6';
      case 'note_added':
        return '#f59e0b';
      case 'reviewed':
        return '#10b981';
      case 'interview':
        return '#ec4899';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="timeline-section">
      <div className="timeline-header">
        <h3>Candidate Timeline</h3>
        <p>History of all activities and status changes</p>
      </div>

      <div className="timeline">
        {timeline.map((event, index) => (
          <div key={event.id} className="timeline-item">
            <div className="timeline-marker">
              <div 
                className="marker-icon"
                style={{ backgroundColor: getActionColor(event.action) }}
              >
                {getActionIcon(event.action)}
              </div>
              {index !== timeline.length - 1 && <div className="timeline-line"></div>}
            </div>

            <div className="timeline-content">
              <div className="timeline-event-header">
                <h4 className="event-action">{event.action.replace('_', ' ')}</h4>
                <span className="event-time">
                  {event.timestamp.toLocaleDateString()} at {event.timestamp.toLocaleTimeString()}
                </span>
              </div>
              
              <p className="event-details">{event.details}</p>
              
              {event.userName && (
                <div className="event-user">
                  By: <strong>{event.userName}</strong>
                </div>
              )}
            </div>
          </div>
        ))}

        {timeline.length === 0 && (
          <div className="empty-timeline">
            <p>No timeline events yet. Activity will appear here as you interact with the candidate.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineSection;