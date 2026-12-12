import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarDays, Plus, AlarmClock } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Checkbox } from '../components/common/Checkbox';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { ProgressBar } from '../components/common/ProgressBar';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskList } from '../components/tasks/TaskList';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Task } from '../types';
import { getTodayString } from '../utils/date';
import { getOverdueTasks, getTodayTasks } from '../utils/tasks';

export function TodayPage() {
  useDocumentTitle('Today');

  const { tasks, preferences, updatePreferences, deleteTask } = useApp();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const todayTasks = getTodayTasks(tasks);
  const completedToday = todayTasks.filter(
    (task) => task.status === 'completed',
  ).length;
  const visibleTodayTasks = preferences.showCompletedInToday
    ? todayTasks
    : todayTasks.filter((task) => task.status !== 'completed');
  const overdueTasks = getOverdueTasks(tasks);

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
        title="Today"
        description={format(new Date(), 'EEEE, MMMM d, yyyy')}
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={openCreate}
          >
            Add today’s task
          </Button>
        }
      />

      {todayTasks.length > 0 && (
        <section className="today-summary" aria-label="Today's progress">
          <div className="today-summary__text">
            <p className="today-summary__title">
              {completedToday} of {todayTasks.length} completed
            </p>
            <p className="today-summary__subtitle">
              {todayTasks.length - completedToday === 0
                ? 'Everything due today is done. Nice work.'
                : `${todayTasks.length - completedToday} task${
                    todayTasks.length - completedToday === 1 ? '' : 's'
                  } still to go.`}
            </p>
          </div>
          <div className="today-summary__progress">
            <ProgressBar
              value={
                todayTasks.length === 0
                  ? 0
                  : (completedToday / todayTasks.length) * 100
              }
              tone="teal"
              label="Today's task completion"
            />
          </div>
        </section>
      )}

      <section className="page-section">
        <div className="section-heading">
          <h2 className="section-heading__title">Scheduled today</h2>
          <div className="section-heading__tools">
            <Checkbox
              checked={preferences.showCompletedInToday}
              onChange={(checked) =>
                updatePreferences({ showCompletedInToday: checked })
              }
              label="Show completed"
            />
          </div>
        </div>

        {visibleTodayTasks.length > 0 ? (
          <TaskList
            tasks={visibleTodayTasks}
            onEdit={openEdit}
            onDelete={setDeletingTask}
            emptyIcon={<CalendarDays size={22} />}
            emptyTitle="Nothing scheduled today"
            emptyMessage="Enjoy the break, or add something small to move forward."
          />
        ) : (
          <EmptyState
            icon={<CalendarDays size={22} />}
            title={
              todayTasks.length > 0
                ? 'Nothing left for today'
                : 'Nothing scheduled today'
            }
            message={
              todayTasks.length > 0
                ? 'All of today’s tasks are complete. Show completed tasks to review them.'
                : 'Add a task for today, or plan ahead on the Upcoming page.'
            }
            action={
              <Button
                variant="primary"
                icon={<Plus size={16} />}
                onClick={openCreate}
              >
                Add a task
              </Button>
            }
          />
        )}
      </section>

      {overdueTasks.length > 0 && (
        <section className="page-section">
          <div className="section-heading">
            <h2 className="section-heading__title">
              <AlarmClock size={17} aria-hidden="true" /> Overdue
            </h2>
            <span className="section-heading__count">
              {overdueTasks.length}
            </span>
          </div>
          <TaskList
            tasks={overdueTasks}
            onEdit={openEdit}
            onDelete={setDeletingTask}
            emptyIcon={<AlarmClock size={22} />}
            emptyTitle="No overdue tasks"
            emptyMessage="You are on top of everything."
          />
        </section>
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={closeForm}
        task={editingTask}
        defaultDueDate={getTodayString()}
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
