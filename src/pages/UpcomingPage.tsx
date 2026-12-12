import { useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskList } from '../components/tasks/TaskList';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Task } from '../types';
import { formatDate } from '../utils/date';
import { isTaskUpcoming, sortTasks } from '../utils/tasks';

export function UpcomingPage() {
  useDocumentTitle('Upcoming');

  const { tasks, deleteTask } = useApp();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Upcoming shows unfinished work only. Completed tasks stay in My Tasks.
  const upcomingTasks = sortTasks(
    tasks.filter(
      (task) => isTaskUpcoming(task) && task.status !== 'completed',
    ),
    'due-asc',
  );

  const groups = new Map<string, Task[]>();
  for (const task of upcomingTasks) {
    if (task.dueDate !== null) {
      const existing = groups.get(task.dueDate) ?? [];
      existing.push(task);
      groups.set(task.dueDate, existing);
    }
  }

  function openCreate() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTask(null);
  }

  function confirmDelete() {
    if (deletingTask === null) {
      return;
    }
    deleteTask(deletingTask.id);
    showToast('Task deleted.');
    setDeletingTask(null);
  }

  return (
    <div className="page">
      <PageHeader
        title="Upcoming"
        description="Unfinished tasks grouped by the day they are due."
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={openCreate}
          >
            New task
          </Button>
        }
      />

      {groups.size === 0 ? (
        <EmptyState
          icon={<CalendarClock size={22} />}
          title="Nothing scheduled ahead"
          message="Tasks with a future due date will appear here, grouped by day."
          action={
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={openCreate}
            >
              Plan a task
            </Button>
          }
        />
      ) : (
        <div className="upcoming-groups">
          {[...groups.entries()].map(([date, dateTasks]) => (
            <section className="upcoming-group" key={date}>
              <div className="section-heading">
                <h2 className="section-heading__title">
                  {formatDate(date, 'EEEE, MMMM d')}
                </h2>
                <span className="section-heading__count">
                  {dateTasks.length}
                </span>
              </div>
              <TaskList
                tasks={dateTasks}
                onEdit={openEdit}
                onDelete={setDeletingTask}
                emptyIcon={<CalendarClock size={22} />}
                emptyTitle="Nothing due"
                emptyMessage="No tasks on this day."
              />
            </section>
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={closeForm}
        task={editingTask}
      />

      <ConfirmDialog
        isOpen={deletingTask !== null}
        title="Delete task?"
        message={
          deletingTask === null
            ? ''
            : `"${deletingTask.title}" will be permanently deleted. This cannot be undone.`
        }
        confirmLabel="Delete task"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
