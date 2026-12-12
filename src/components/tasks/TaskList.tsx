import type { ReactNode } from 'react';
import type { Task } from '../../types';
import { EmptyState } from '../common/EmptyState';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  compact?: boolean;
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyMessage: string;
  emptyAction?: ReactNode;
}

export function TaskList({
  tasks,
  onEdit,
  onDelete,
  compact = false,
  emptyIcon,
  emptyTitle,
  emptyMessage,
  emptyAction,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        message={emptyMessage}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          compact={compact}
        />
      ))}
    </div>
  );
}
