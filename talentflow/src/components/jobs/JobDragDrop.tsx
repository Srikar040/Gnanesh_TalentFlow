import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Job } from '../../types';
import './JobDragDrop.css';

interface DraggedItem {
  type: string;
  job: Job;
  index: number;
}

interface JobDragProps {
  job: Job;
  index: number;
  onReorder: (fromOrder: number, toOrder: number) => Promise<void>;
  children: React.ReactNode;
}

const JobDragItem: React.FC<JobDragProps> = ({
  job,
  index,
  onReorder,
  children
}) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'job',
    item: { type: 'job', job, index },
    collect: (monitor: any) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'job',
    drop: (item: DraggedItem) => {
      if (item.index !== index) {
        onReorder(item.job.order, job.order);
      }
    },
    collect: (monitor: any) => ({
      isOver: monitor.isOver(),
    }),
  });

  const dragDropRef = (node: any) => {
    drag(node);
    drop(node);
  };

  return (
    <div
      ref={dragDropRef}
      className={`job-drag-item ${isDragging ? 'dragging' : ''} ${isOver ? 'drop-over' : ''}`}
    >
      {children}
      <div className="drag-handle">⋮⋮</div>
    </div>
  );
};

export const JobDragItemWrapper = JobDragItem;
